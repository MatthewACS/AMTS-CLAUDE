package controller

import (
	"mdms/config"
	"mdms/models"
	"mdms/services"
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
)

func GetFloors(c *gin.Context) {
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "10"))
	search := c.Query("search")
	activeStr := c.Query("active")
	buildingIDStr := c.Query("building_id")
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

	var buildingID *uint
	if buildingIDStr != "" {
		val, err := strconv.ParseUint(buildingIDStr, 10, 32)
		if err == nil {
			id := uint(val)
			buildingID = &id
		}
	}

	floors, totalCount, err := services.GetAllFloors(page, limit, search, active, buildingID, sort, order)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"data": floors,
		"pagination": gin.H{
			"page":  page,
			"limit": limit,
			"total": totalCount,
			"pages": (totalCount + limit - 1) / limit,
		},
	})
}

func GetFloor(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Invalid ID",
		})
		return
	}

	floor, err := services.GetFloorByID(uint(id))
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{
			"error": "Floor not found",
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"data": floor,
	})
}

func CreateFloor(c *gin.Context) {
	var floorData struct {
		BuildingID uint   `json:"building_id" binding:"required"`
		Code       string `json:"code" binding:"required"`
		FloorName  string `json:"floor_name" binding:"required"`
	}

	if err := c.ShouldBindJSON(&floorData); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": err.Error(),
		})
		return
	}

	// Check for duplicate code
	var existingFloor models.Floor
	if err := config.DB.Where("code = ?", floorData.Code).First(&existingFloor).Error; err == nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Floor code already exists",
		})
		return
	}

	floor := &models.Floor{
		BuildingID: floorData.BuildingID,
		Code:       floorData.Code,
		FloorName:  floorData.FloorName,
		Active:     true,
	}

	if err := services.CreateFloor(floor); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": err.Error(),
		})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"message": "Floor created successfully",
		"data":    floor,
	})
}

func UpdateFloor(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Invalid ID",
		})
		return
	}

	var floorData struct {
		BuildingID uint   `json:"building_id" binding:"required"`
		Code       string `json:"code" binding:"required"`
		FloorName  string `json:"floor_name" binding:"required"`
	}

	if err := c.ShouldBindJSON(&floorData); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": err.Error(),
		})
		return
	}

	floor, err := services.GetFloorByID(uint(id))
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{
			"error": "Floor not found",
		})
		return
	}

	floor.BuildingID = floorData.BuildingID
	floor.Code = floorData.Code
	floor.FloorName = floorData.FloorName

	if err := services.UpdateFloor(floor); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "Floor updated successfully",
		"data":    floor,
	})
}

func SetFloorActive(c *gin.Context) {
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

	if err := services.SetFloorActive(uint(id), active); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "Floor status updated successfully",
	})
}

func DeleteFloor(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Invalid ID",
		})
		return
	}

	if err := services.DeleteFloor(uint(id)); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "Floor deleted successfully",
	})
}
