package services

import (
	"mdms/models"
	"mdms/repository"
)

func CreateArea(area *models.Area) error {
	return repository.CreateArea(area)
}

func GetAreaByID(id uint) (*models.Area, error) {
	return repository.FindAreaByID(id)
}

func GetAllAreas(page, limit int, search string, active *bool, sort, order string) ([]models.Area, int, error) {
	return repository.GetAllAreas(page, limit, search, active, sort, order)
}

func UpdateArea(area *models.Area) error {
	return repository.UpdateArea(area)
}

func DeleteArea(id uint) error {
	return repository.DeleteArea(id)
}

func SetAreaActive(id uint, active bool) error {
	return repository.SetAreaActive(id, active)
}
