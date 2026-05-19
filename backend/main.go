package main

import (
	"mdms/config"
	"mdms/routes"
	"mdms/seeders"
	"os"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"
)

func main() {
	err := godotenv.Load()
	if err != nil {
		panic("Error loading .env file: " + err.Error())
	}

	config.Connect()
	config.AutoMigrate()
	seeders.SeedDatabase()

	r := gin.Default()

	r.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"http://localhost:3000", "http://127.0.0.1:3000", "http://localhost:3001", "http://127.0.0.1:3001"},
		AllowMethods:     []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Authorization"},
		AllowCredentials: true,
	}))

	api := r.Group("/api")

	routes.AuthRoutes(api)
	routes.AreaRoutes(api)
	routes.BuildingRoutes(api)
	routes.FloorRoutes(api)
	routes.RoomRoutes(api)
	routes.VendorRoutes(api)
	routes.DashboardRoutes(api)
		routes.GroupRoutes(api)
		routes.SubGroupRoutes(api)
		routes.CategoryRoutes(api)
		routes.ClassRoutes(api)
		routes.SubClassRoutes(api)

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	r.Run(":" + port)
}
