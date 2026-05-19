package controller

import (
	"mdms/config"
	"mdms/models"
	"mdms/services"
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
)

func GetVendors(c *gin.Context) {
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "10"))
	search := c.Query("search")
	activeStr := c.Query("active")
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

	vendors, totalCount, err := services.GetAllVendors(page, limit, search, active, sort, order)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"data": vendors,
		"pagination": gin.H{
			"page":  page,
			"limit": limit,
			"total": totalCount,
			"pages": (totalCount + limit - 1) / limit,
		},
	})
}

func GetVendor(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Invalid ID",
		})
		return
	}

	vendor, err := services.GetVendorByID(uint(id))
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{
			"error": "Vendor not found",
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"data": vendor,
	})
}

func CreateVendor(c *gin.Context) {
	var vendorData struct {
		VendorCode string `json:"vendor_code" binding:"required"`
		VendorName string `json:"vendor_name" binding:"required"`
		Email      string `json:"email"`
		Phone      string `json:"phone"`
		Address    string `json:"address"`
	}

	if err := c.ShouldBindJSON(&vendorData); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": err.Error(),
		})
		return
	}

	// Check for duplicate code
	var existingVendor models.Vendor
	if err := config.DB.Where("vendor_code = ?", vendorData.VendorCode).First(&existingVendor).Error; err == nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Vendor code already exists",
		})
		return
	}

	vendor := &models.Vendor{
		VendorCode: vendorData.VendorCode,
		VendorName: vendorData.VendorName,
		Email:      vendorData.Email,
		Phone:      vendorData.Phone,
		Address:    vendorData.Address,
		Active:     true,
	}

	if err := services.CreateVendor(vendor); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": err.Error(),
		})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"message": "Vendor created successfully",
		"data":    vendor,
	})
}

func UpdateVendor(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Invalid ID",
		})
		return
	}

	var vendorData struct {
		VendorCode string `json:"vendor_code" binding:"required"`
		VendorName string `json:"vendor_name" binding:"required"`
		Email      string `json:"email"`
		Phone      string `json:"phone"`
		Address    string `json:"address"`
	}

	if err := c.ShouldBindJSON(&vendorData); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": err.Error(),
		})
		return
	}

	vendor, err := services.GetVendorByID(uint(id))
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{
			"error": "Vendor not found",
		})
		return
	}

	vendor.VendorCode = vendorData.VendorCode
	vendor.VendorName = vendorData.VendorName
	vendor.Email = vendorData.Email
	vendor.Phone = vendorData.Phone
	vendor.Address = vendorData.Address

	if err := services.UpdateVendor(vendor); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "Vendor updated successfully",
		"data":    vendor,
	})
}

func SetVendorActive(c *gin.Context) {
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

	if err := services.SetVendorActive(uint(id), active); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "Vendor status updated successfully",
	})
}

func DeleteVendor(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Invalid ID",
		})
		return
	}

	if err := services.DeleteVendor(uint(id)); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "Vendor deleted successfully",
	})
}
