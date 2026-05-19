package repository

import (
	"mdms/config"
	"mdms/models"
)

func CreateArea(area *models.Area) error {
	return config.DB.Create(area).Error
}

func FindAreaByID(id uint) (*models.Area, error) {
	var area models.Area
	err := config.DB.First(&area, id).Error
	if err != nil {
		return nil, err
	}
	return &area, nil
}

func GetAllAreas(page, limit int, search string, active *bool, sort, order string) ([]models.Area, int, error) {
	var areas []models.Area
	var totalCount int

	query := config.DB.Model(&models.Area{})

	if search != "" {
		query = query.Where("code LIKE ? OR area_name LIKE ?", "%"+search+"%", "%"+search+"%")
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
			"code":        "code",
			"area_name":   "area_name",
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

	err = query.Offset(offset).Limit(limit).Order(orderClause).Find(&areas).Error

	return areas, totalCount, err
}

func UpdateArea(area *models.Area) error {
	return config.DB.Save(area).Error
}

func DeleteArea(id uint) error {
	return config.DB.Delete(&models.Area{}, id).Error
}

func SetAreaActive(id uint, active bool) error {
	var area models.Area
	err := config.DB.First(&area, id).Error
	if err != nil {
		return err
	}
	area.Active = active
	return config.DB.Save(&area).Error
}
