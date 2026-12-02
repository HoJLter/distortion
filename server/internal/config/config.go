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
	Host string `yaml:"host"`
	Port int    `yaml:"port"`
	Url  string `yaml:"url"`
}

type RedisConfig struct {
	Port int `yaml:"port"`
}

type LoggingConfig struct {
	Level     string     `yaml:"level"`
	Format    string     `yaml:"format"`
	AddSource bool       `yaml:"add_source"`
	JsonFile  string     `yaml:"json_file"`
	Type      LoggerType `yaml:"type"`
}

type ServerConfig struct {
	Port int `yaml:"port"`
}

type Config struct {
	Server   ServerConfig   `yaml:"server"`
	Database DatabaseConfig `yaml:"database"`
	Redis    RedisConfig    `yaml:"redis"`
	Logger   LoggingConfig  `yaml:"logger"`
}

func LoadConfig() Config {
	var config Config
	err := cleanenv.ReadConfig("config.yaml", &config)
	if err != nil {
		log.Fatalln("Error while loading app configuration")
	}

	return config
}
