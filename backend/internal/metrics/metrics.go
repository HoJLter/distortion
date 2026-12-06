package metrics

import (
	"github.com/prometheus/client_golang/prometheus"
)

var ActiveWsConnections = prometheus.NewCounter(prometheus.CounterOpts{
	Name: "active_websockets_connections",
	Help: "Number of active websockets connections",
})

func SetupMetrics() {
	prometheus.MustRegister(ActiveWsConnections)
}
