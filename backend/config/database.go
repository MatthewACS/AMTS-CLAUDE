package config

import (
	"fmt"
	"mdms/models"
	"os"

	"github.com/jinzhu/gorm"
	_ "github.com/jinzhu/gorm/dialects/postgres"
	"github.com/joho/godotenv"
)

var DB *gorm.DB

func Connect() {
	err := godotenv.Load()
	if err != nil {
		fmt.Println("Error loading .env file")
	}

	dbURL := os.Getenv("DATABASE_URL")
	db, err := gorm.Open("postgres", dbURL)
	if err != nil {
		panic("Failed to connect to database: " + err.Error())
	}

	DB = db

	fmt.Println("Database connection successful")
}

func AutoMigrate() {
	DB.AutoMigrate(
		&models.User{},
		&models.Area{},
		&models.Building{},
		&models.Floor{},
		&models.Room{},
		&models.Vendor{},
		&models.Group{},
		&models.SubGroup{},
		&models.Category{},
		&models.Class{},
		&models.SubClass{},
	)
	fmt.Println("Database auto-migration completed")
}
