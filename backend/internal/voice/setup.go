package voice

import (
	"fmt"
	"server/internal/config"

	"github.com/pion/ice/v4"
	"github.com/pion/webrtc/v4"
)

func NewWebRTCAPI(cfg config.WebRTCConfig) (*webrtc.API, error) {
	mux, err := ice.NewMultiUDPMuxFromPort(cfg.UDPPort)
	if err != nil {
		return nil, fmt.Errorf("failed to create UDP mux: %w", err)
	}

	settingEngine := webrtc.SettingEngine{}

	settingEngine.SetICEUDPMux(mux)

	//err = settingEngine.SetICEAddressRewriteRules(
	//	webrtc.ICEAddressRewriteRule{
	//		External:        []string{cfg.ExternalIP},
	//		AsCandidateType: webrtc.ICECandidateTypeHost,
	//		Mode:            webrtc.ICEAddressRewriteReplace,
	//	},
	//)

	if err != nil {
		mux.Close()
		return nil, fmt.Errorf("failed to set ICE address rewrite rules: %w", err)
	}

	api := webrtc.NewAPI(
		webrtc.WithSettingEngine(settingEngine),
	)

	return api, nil
}
