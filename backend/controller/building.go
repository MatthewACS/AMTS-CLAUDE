package controller

import (
	"mdms/config"
	"mdms/models"
	"mdms/services"
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
)

func GetBuildings(c *gin.Context) {
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "10"))
	search := c.Query("search")
	activeStr := c.Query("active")
	areaIDStr := c.Query("area_id")
	sort := c.Query("sort")
	order := c.Query("order")

	var active *bool
	if activeStr != "" {
		val, err := strconv.ParseBool(activeStr)
		if err == nil {
			active = new(bool)
			*active = val
		}
	}

	var areaID *uint
	if areaIDStr != "" {
		val, err := strconv.ParseUint(areaIDStr, 10, 32)
		if err == nil {
			id := uint(val)
			areaID = &id
		}
	}

	buildings, totalCount, err := services.GetAllBuildings(page, limit, search, active, areaID, sort, order)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"data": buildings,
		"pagination": gin.H{
			"page":  page,
			"limit": limit,
			"total": totalCount,
			"pages": (totalCount + limit - 1) / limit,
		},
	})
}

func GetBuilding(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Invalid ID",
		})
		return
	}

	building, err := services.GetBuildingByID(uint(id))
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{
			"error": "Building not found",
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"data": building,
	})
}

func CreateBuilding(c *gin.Context) {
	var buildingData struct {
		AreaID      uint   `json:"area_id" binding:"required"`
		Code        string `json:"code" binding:"required"`
		BuildingName string `json:"building_name" binding:"required"`
	}

	if err := c.ShouldBindJSON(&buildingData); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": err.Error(),
		})
		return
	}

	// Check for duplicate code
	var existingBuilding models.Building
	if err := config.DB.Where("code = ?", buildingData.Code).First(&existingBuilding).Error; err == nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Building code already exists",
		})
		return
	}

	building := &models.Building{
		AreaID:         buildingData.AreaID,
		Code:           buildingData.Code,
		BuildingName: buildingData.BuildingName,
		Active:         true,
	}

	if err := services.CreateBuilding(building); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": err.Error(),
		})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"message": "Building created successfully",
		"data":    building,
	})
}

func UpdateBuilding(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Invalid ID",
		})
		return
	}

	var buildingData struct {
		AreaID         uint   `json:"area_id" binding:"required"`
		Code           string `json:"code" binding:"required"`
		BuildingName  string `json:"building_name" binding:"required"`
	}

	if err := c.ShouldBindJSON(&buildingData); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": err.Error(),
		})
		return
	}

	building, err := services.GetBuildingByID(uint(id))
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{
			"error": "Building not found",
		})
		return
	}

	building.AreaID = buildingData.AreaID
	building.Code = buildingData.Code
	building.BuildingName = buildingData.BuildingName

	if err := services.UpdateBuilding(building); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "Building updated successfully",
		"data":    building,
	})
}

func SetBuildingActive(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Invalid ID",
		})
		return
	}

	var activeData map[string]bool
	if err := c.ShouldBindJSON(&activeData); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": err.Error(),
		})
		return
	}

	active, ok := activeData["active"]
	if !ok {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Active field is required",
		})
		return
	}

	if err := services.SetBuildingActive(uint(id), active); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "Building status updated successfully",
	})
}

func DeleteBuilding(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Invalid ID",
		})
		return
	}

	if err := services.DeleteBuilding(uint(id)); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "Building deleted successfully",
	})
}
