package voice

import (
	"context"
	"fmt"
	"log/slog"
	"net"
	"server/internal/config"
	"time"

	"github.com/pion/ice/v4"
	"github.com/pion/webrtc/v4"
)

func NewWebRTCAPI(cfg config.WebRTCConfig) (*webrtc.API, error) {
	if cfg.UDPPort < 1 || cfg.UDPPort > 65535 {
		return nil, fmt.Errorf("invalid WEBRTC_UDP_PORT: %d", cfg.UDPPort)
	}

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	ips, err := net.DefaultResolver.LookupIP(ctx, "ip4", cfg.Domain)
	if err != nil {
		return nil, fmt.Errorf("resolve MESSENGER_DOMAIN %q: %w", cfg.Domain, err)
	}
	if len(ips) == 0 || ips[0].IsUnspecified() || ips[0].IsMulticast() {
		return nil, fmt.Errorf("no usable IPv4 address for %q", cfg.Domain)
	}
	publicIP := ips[0]

	// Multiple Docker interfaces would produce identical rewritten candidates.
	// Ask the kernel for the outbound interface without sending a packet.
	local := &net.UDPAddr{Port: cfg.UDPPort}
	if !publicIP.IsLoopback() {
		route, err := net.DialUDP("udp4", nil, &net.UDPAddr{IP: publicIP, Port: cfg.UDPPort})
		if err != nil {
			return nil, fmt.Errorf("select WebRTC interface: %w", err)
		}
		local.IP = route.LocalAddr().(*net.UDPAddr).IP
		route.Close()
	}

	conn, err := net.ListenUDP("udp4", local)
	if err != nil {
		return nil, fmt.Errorf("listen for WebRTC: %w", err)
	}
	mux := ice.NewUDPMuxDefault(ice.UDPMuxParams{UDPConn: conn})
	settings, err := voiceSettings(publicIP, mux)
	if err != nil {
		mux.Close()
		return nil, err
	}
	slog.Info("WebRTC listening", "local", conn.LocalAddr(), "advertised", publicIP.String(), "port", cfg.UDPPort)
	return webrtc.NewAPI(webrtc.WithSettingEngine(settings)), nil
}

func voiceSettings(publicIP net.IP, mux ice.UDPMux) (webrtc.SettingEngine, error) {
	var settings webrtc.SettingEngine
	settings.SetIncludeLoopbackCandidate(publicIP.IsLoopback())
	if err := settings.SetICEAddressRewriteRules(webrtc.ICEAddressRewriteRule{
		External:        []string{publicIP.String()},
		AsCandidateType: webrtc.ICECandidateTypeHost,
		Mode:            webrtc.ICEAddressRewriteReplace,
	}); err != nil {
		return settings, fmt.Errorf("configure WebRTC address: %w", err)
	}

	settings.SetICEUDPMux(mux)
	return settings, nil
}
