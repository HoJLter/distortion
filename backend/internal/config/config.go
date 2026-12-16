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
	Host     string `yaml:"host" env:"DATABASE_HOST" env-default:"postgres"`
	Port     int    `yaml:"port" env:"DATABASE_PORT" env-default:"5432"`
	User     string `yaml:"user" env:"DATABASE_USER" env-default:"msgr"`
	Password string `yaml:"password" env:"DATABASE_PASSWORD"`
	Name     string `yaml:"name" env:"DATABASE_NAME" env-default:"msgr_db"`
}

type RedisConfig struct {
	Host string `env:"REDIS_HOST" env-default:"redis"`
	Port int    `env:"REDIS_PORT" env-default:"6379"`
}

type LoggingConfig struct {
	Level     string     `yaml:"level" env:"LOGGER_LEVEL" env-default:"DEBUG"`
	Format    string     `yaml:"format" env:"LOGGER_FORMAT" env-default:"%Y-%M-%d"`
	AddSource bool       `yaml:"add_source" env:"LOGGER_ADD_SOURCE" env-default:"false"`
	JsonFile  string     `yaml:"json_file" env:"LOGGER_JSON_FILE" env-default:"logs.json"`
	Type      LoggerType `yaml:"type" env:"LOGGER_TYPE" env-default:"text"`
}

type ServerConfig struct {
	Port int `yaml:"port" env:"BACKEND_PORT" env-default:"8080"`
}

type WebRTCConfig struct {
	Domain  string `env:"MESSENGER_DOMAIN" env-default:"localhost"`
	UDPPort int    `env:"WEBRTC_UDP_PORT" env-default:"50000"`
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
