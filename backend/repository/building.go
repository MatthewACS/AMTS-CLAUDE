package repository

import (
	"mdms/config"
	"mdms/models"
)

func CreateBuilding(building *models.Building) error {
	return config.DB.Create(building).Error
}

func FindBuildingByID(id uint) (*models.Building, error) {
	var building models.Building
	err := config.DB.First(&building, id).Error
	if err != nil {
		return nil, err
	}
	return &building, nil
}

func GetAllBuildings(page, limit int, search string, active *bool, areaID *uint, sort, order string) ([]models.Building, int, error) {
	var buildings []models.Building
	var totalCount int

	query := config.DB.Model(&models.Building{})

	if search != "" {
		query = query.Where("code LIKE ? OR building_name LIKE ?", "%"+search+"%", "%"+search+"%")
	}

	if active != nil {
		query = query.Where("active = ?", *active)
	}

	if areaID != nil {
		query = query.Where("area_id = ?", *areaID)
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
			"code":         "code",
			"building_name": "building_name",
			"area":         "area_id", // Since area is a relation, we sort by area_id
			"active":       "active",
			"created_at":   "created_at",
			"updated_at":   "updated_at",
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

	err = query.Offset(offset).Limit(limit).Order(orderClause).Find(&buildings).Error

	return buildings, totalCount, err
}

func UpdateBuilding(building *models.Building) error {
	return config.DB.Save(building).Error
}

func DeleteBuilding(id uint) error {
	return config.DB.Delete(&models.Building{}, id).Error
}

func SetBuildingActive(id uint, active bool) error {
	var building models.Building
	err := config.DB.First(&building, id).Error
	if err != nil {
		return err
	}
	building.Active = active
	return config.DB.Save(&building).Error
}
