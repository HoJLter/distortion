package voice

import (
	"net"
	"strconv"
	"strings"
	"testing"
	"time"

	"github.com/pion/ice/v4"
	"github.com/pion/logging"
	"github.com/pion/transport/v5/vnet"
	"github.com/pion/webrtc/v4"
)

func TestVoiceWithoutExternalSTUN(t *testing.T) {
	check := func(err error) {
		t.Helper()
		if err != nil {
			t.Fatal(err)
		}
	}
	const publicIP = "192.0.2.10"
	const port = 50000
	logger := logging.NewDefaultLoggerFactory()
	wan, err := vnet.NewRouter(&vnet.RouterConfig{CIDR: "192.0.2.0/24", LoggerFactory: logger})
	check(err)
	// Simulate a published Docker port and a client on a separate private network.
	lan, err := vnet.NewRouter(&vnet.RouterConfig{
		CIDR: "172.18.0.0/24", StaticIPs: []string{publicIP + "/172.18.0.6"},
		NATType: &vnet.NATType{Mode: vnet.NATModeNAT1To1}, LoggerFactory: logger,
	})
	check(err)
	serverNet, err := vnet.NewNet(&vnet.NetConfig{StaticIPs: []string{"172.18.0.6"}})
	check(err)
	check(lan.AddNet(serverNet))
	check(wan.AddRouter(lan))
	clientLAN, err := vnet.NewRouter(&vnet.RouterConfig{
		CIDR: "10.0.0.0/24", StaticIPs: []string{"192.0.2.20"}, LoggerFactory: logger,
	})
	check(err)
	clientNet, err := vnet.NewNet(&vnet.NetConfig{StaticIPs: []string{"10.0.0.2"}})
	check(err)
	check(clientLAN.AddNet(clientNet))
	check(wan.AddRouter(clientLAN))
	check(wan.Start())
	defer wan.Stop()

	conn, err := serverNet.ListenPacket("udp4", "172.18.0.6:50000")
	check(err)
	mux := ice.NewUDPMuxDefault(ice.UDPMuxParams{UDPConn: conn})
	defer mux.Close()
	se, err := voiceSettings(net.ParseIP(publicIP), mux)
	check(err)
	se.SetNet(serverNet)
	se.SetICEMulticastDNSMode(ice.MulticastDNSModeDisabled)
	api := webrtc.NewAPI(webrtc.WithSettingEngine(se))
	var settings webrtc.SettingEngine
	settings.SetNet(clientNet)
	settings.SetICEMulticastDNSMode(ice.MulticastDNSModeDisabled)
	client, err := webrtc.NewAPI(webrtc.WithSettingEngine(settings)).NewPeerConnection(webrtc.Configuration{})
	check(err)
	defer client.Close()

	connected := make(chan struct{}, 1)
	client.OnConnectionStateChange(func(state webrtc.PeerConnectionState) {
		if state == webrtc.PeerConnectionStateConnected {
			connected <- struct{}{}
		}
	})
	_, err = client.AddTransceiverFromKind(webrtc.RTPCodecTypeAudio)
	check(err)
	offer, err := client.CreateOffer(nil)
	check(err)
	gathered := webrtc.GatheringCompletePromise(client)
	check(client.SetLocalDescription(offer))
	select {
	case <-gathered:
	case <-time.After(5 * time.Second):
		t.Fatal("ICE gathering timeout")
	}

	answer, peer, err := ServiceVoiceJoin(&HandleSdpOfferParams{API: api, Offer: *client.LocalDescription(), UserUID: "test", ChannelUID: "room"})
	check(err)
	defer peer.connection.Close()
	count := 0
	for _, line := range strings.Split(answer.SDP, "\r\n") {
		if !strings.HasPrefix(line, "a=candidate:") {
			continue
		}
		count++
		fields := strings.Fields(line)
		if len(fields) < 8 || fields[4] != publicIP || fields[5] != strconv.Itoa(port) || fields[7] != "host" || !strings.EqualFold(fields[2], "udp") {
			t.Fatalf("unexpected ICE candidate: %s", line)
		}
	}
	if count == 0 {
		t.Fatal("no ICE candidates")
	}
	check(client.SetRemoteDescription(*answer))
	select {
	case <-connected:
	case <-time.After(5 * time.Second):
		t.Fatal("WebRTC connection timeout")
	}
}
