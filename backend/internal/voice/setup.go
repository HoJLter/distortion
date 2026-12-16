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

	api := webrtc.NewAPI(
		webrtc.WithSettingEngine(settingEngine),
	)

	return api, nil
}
