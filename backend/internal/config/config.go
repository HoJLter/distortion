package config

import (
	"log"

	"github.com/ilyakaznacheev/cleanenv"
)

type LoggerType string

const (
	TextLogger LoggerType = "text"
	JsonLogger LoggerType = "json"
)

type DatabaseConfig struct {
	Host     string `yaml:"host" env:"DATABASE_HOST"`
	Port     int    `yaml:"port" env:"DATABASE_PORT"`
	User     string `yaml:"user" env:"DATABASE_USER"`
	Password string `yaml:"password" env:"DATABASE_PASSWORD"`
	Name     string `yaml:"name" env:"DATABASE_NAME"`
}

type RedisConfig struct {
	Host string `env:"REDIS_HOST"`
	Port int    `env:"REDIS_PORT"`
}

type LoggingConfig struct {
	Level     string     `yaml:"level" env:"LOGGER_LEVEL"`
	Format    string     `yaml:"format" env:"LOGGER_FORMAT"`
	AddSource bool       `yaml:"add_source" env:"LOGGER_ADD_SOURCE"`
	JsonFile  string     `yaml:"json_file" env:"LOGGER_JSON_FILE"`
	Type      LoggerType `yaml:"type" env:"LOGGER_TYPE"`
}

type ServerConfig struct {
	Port int `yaml:"port" env:"BACKEND_PORT"`
}

type WebRTCConfig struct {
	ExternalIP string `env:"WEBRTC_EXTERNAL_IP"`
	UDPPort    int    `env:"WEBRTC_UDP_PORT"`
}

type Config struct {
	Server   ServerConfig   `yaml:"server"`
	Database DatabaseConfig `yaml:"database"`
	Redis    RedisConfig    `yaml:"redis"`
	Logger   LoggingConfig  `yaml:"logger"`
	WebRTC   WebRTCConfig   `yaml:"webrtc"`
}

func LoadConfig() Config {
	var config Config

	err := cleanenv.ReadEnv(&config)
	if err != nil {
		log.Fatalln("Error while loading environment variables:", err)
	}

	return config
}
