package controller

import (
	"mdms/config"
	"mdms/models"
	"net/http"

	"github.com/gin-gonic/gin"
)

func GetDashboardStats(c *gin.Context) {
	var stats struct {
		TotalAreas      int `json:"total_areas"`
		TotalBuildings  int `json:"total_buildings"`
		TotalFloors     int `json:"total_floors"`
		TotalRooms      int `json:"total_rooms"`
		TotalVendors    int `json:"total_vendors"`
		ActiveAreas     int `json:"active_areas"`
		ActiveBuildings int `json:"active_buildings"`
		ActiveFloors    int `json:"active_floors"`
		ActiveRooms     int `json:"active_rooms"`
		ActiveVendors   int `json:"active_vendors"`
	}

	config.DB.Model(&models.Area{}).Count(&stats.TotalAreas)
	config.DB.Model(&models.Area{}).Where("active = ?", true).Count(&stats.ActiveAreas)

	config.DB.Model(&models.Building{}).Count(&stats.TotalBuildings)
	config.DB.Model(&models.Building{}).Where("active = ?", true).Count(&stats.ActiveBuildings)

	config.DB.Model(&models.Floor{}).Count(&stats.TotalFloors)
	config.DB.Model(&models.Floor{}).Where("active = ?", true).Count(&stats.ActiveFloors)

	config.DB.Model(&models.Room{}).Count(&stats.TotalRooms)
	config.DB.Model(&models.Room{}).Where("active = ?", true).Count(&stats.ActiveRooms)

	config.DB.Model(&models.Vendor{}).Count(&stats.TotalVendors)
	config.DB.Model(&models.Vendor{}).Where("active = ?", true).Count(&stats.ActiveVendors)

	c.JSON(http.StatusOK, gin.H{
		"data": stats,
	})
}
