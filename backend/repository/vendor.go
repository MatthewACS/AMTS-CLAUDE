package repository

import (
	"mdms/config"
	"mdms/models"
)

func CreateVendor(vendor *models.Vendor) error {
	return config.DB.Create(vendor).Error
}

func FindVendorByID(id uint) (*models.Vendor, error) {
	var vendor models.Vendor
	err := config.DB.First(&vendor, id).Error
	if err != nil {
		return nil, err
	}
	return &vendor, nil
}

func GetAllVendors(page, limit int, search string, active *bool, sort, order string) ([]models.Vendor, int, error) {
	var vendors []models.Vendor
	var totalCount int

	query := config.DB.Model(&models.Vendor{})

	if search != "" {
		query = query.Where("vendor_code LIKE ? OR vendor_name LIKE ? OR email LIKE ?", "%"+search+"%", "%"+search+"%", "%"+search+"%")
	}

	if active != nil {
		query = query.Where("active = ?", *active)
	}

	err := query.Count(&totalCount).Error
	if err != nil {
		return nil, 0, err
	}

	offset := (page - 1) * limit

	// Sorting
	orderClause := "created_at DESC"
	if sort != "" {
		// Map frontend column names to database column names
		columnMap := map[string]string{
			"vendor_code": "vendor_code",
			"vendor_name": "vendor_name",
			"email":       "email",
			"phone":       "phone",
			"active":      "active",
			"created_at":  "created_at",
			"updated_at":  "updated_at",
		}

		dbColumn, ok := columnMap[sort]
		if ok {
			if order == "asc" || order == "desc" {
				orderClause = dbColumn + " " + order
			} else {
				orderClause = dbColumn + " DESC"
			}
		}
	}

	err = query.Offset(offset).Limit(limit).Order(orderClause).Find(&vendors).Error

	return vendors, totalCount, err
}

func UpdateVendor(vendor *models.Vendor) error {
	return config.DB.Save(vendor).Error
}

func DeleteVendor(id uint) error {
	return config.DB.Delete(&models.Vendor{}, id).Error
}

func SetVendorActive(id uint, active bool) error {
	var vendor models.Vendor
	err := config.DB.First(&vendor, id).Error
	if err != nil {
		return err
	}
	vendor.Active = active
	return config.DB.Save(&vendor).Error
}
