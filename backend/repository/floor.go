package repository

import (
	"mdms/config"
	"mdms/models"
)

func CreateFloor(floor *models.Floor) error {
	return config.DB.Create(floor).Error
}

func FindFloorByID(id uint) (*models.Floor, error) {
	var floor models.Floor
	err := config.DB.First(&floor, id).Error
	if err != nil {
		return nil, err
	}
	return &floor, nil
}

func GetAllFloors(page, limit int, search string, active *bool, buildingID *uint, sort, order string) ([]models.Floor, int, error) {
	var floors []models.Floor
	var totalCount int

	query := config.DB.Model(&models.Floor{})

	if search != "" {
		query = query.Where("code LIKE ? OR floor_name LIKE ?", "%"+search+"%", "%"+search+"%")
	}

	if active != nil {
		query = query.Where("active = ?", *active)
	}

	if buildingID != nil {
		query = query.Where("building_id = ?", *buildingID)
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
			"floor_name":   "floor_name",
			"building":     "building_id", // Since building is a relation, we sort by building_id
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

	err = query.Offset(offset).Limit(limit).Order(orderClause).Find(&floors).Error

	return floors, totalCount, err
}

func UpdateFloor(floor *models.Floor) error {
	return config.DB.Save(floor).Error
}

func DeleteFloor(id uint) error {
	return config.DB.Delete(&models.Floor{}, id).Error
}

func SetFloorActive(id uint, active bool) error {
	var floor models.Floor
	err := config.DB.First(&floor, id).Error
	if err != nil {
		return err
	}
	floor.Active = active
	return config.DB.Save(&floor).Error
}
