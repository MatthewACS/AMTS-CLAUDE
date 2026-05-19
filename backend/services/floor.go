package services

import (
	"mdms/models"
	"mdms/repository"
)

func CreateFloor(floor *models.Floor) error {
	return repository.CreateFloor(floor)
}

func GetFloorByID(id uint) (*models.Floor, error) {
	return repository.FindFloorByID(id)
}

func GetAllFloors(page, limit int, search string, active *bool, buildingID *uint, sort, order string) ([]models.Floor, int, error) {
	return repository.GetAllFloors(page, limit, search, active, buildingID, sort, order)
}

func UpdateFloor(floor *models.Floor) error {
	return repository.UpdateFloor(floor)
}

func DeleteFloor(id uint) error {
	return repository.DeleteFloor(id)
}

func SetFloorActive(id uint, active bool) error {
	return repository.SetFloorActive(id, active)
}
