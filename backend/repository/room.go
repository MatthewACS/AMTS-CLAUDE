package repository

import (
	"mdms/config"
	"mdms/models"
)

func CreateRoom(room *models.Room) error {
	return config.DB.Create(room).Error
}

func FindRoomByID(id uint) (*models.Room, error) {
	var room models.Room
	err := config.DB.First(&room, id).Error
	if err != nil {
		return nil, err
	}
	return &room, nil
}

func GetAllRooms(page, limit int, search string, active *bool, floorID *uint, sort, order string) ([]models.Room, int, error) {
	var rooms []models.Room
	var totalCount int

	query := config.DB.Model(&models.Room{})

	if search != "" {
		query = query.Where("code LIKE ? OR room_name LIKE ?", "%"+search+"%", "%"+search+"%")
	}

	if active != nil {
		query = query.Where("active = ?", *active)
	}

	if floorID != nil {
		query = query.Where("floor_id = ?", *floorID)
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
			"room_name":    "room_name",
			"floor":        "floor_id", // Since floor is a relation, we sort by floor_id
			"capacity":     "capacity",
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

	err = query.Offset(offset).Limit(limit).Order(orderClause).Find(&rooms).Error

	return rooms, totalCount, err
}

func UpdateRoom(room *models.Room) error {
	return config.DB.Save(room).Error
}

func DeleteRoom(id uint) error {
	return config.DB.Delete(&models.Room{}, id).Error
}

func SetRoomActive(id uint, active bool) error {
	var room models.Room
	err := config.DB.First(&room, id).Error
	if err != nil {
		return err
	}
	room.Active = active
	return config.DB.Save(&room).Error
}
