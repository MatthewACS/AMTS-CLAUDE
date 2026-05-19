package services

import (
	"mdms/models"
	"mdms/repository"
)

func CreateBuilding(building *models.Building) error {
	return repository.CreateBuilding(building)
}

func GetBuildingByID(id uint) (*models.Building, error) {
	return repository.FindBuildingByID(id)
}

func GetAllBuildings(page, limit int, search string, active *bool, areaID *uint, sort, order string) ([]models.Building, int, error) {
	return repository.GetAllBuildings(page, limit, search, active, areaID, sort, order)
}

func UpdateBuilding(building *models.Building) error {
	return repository.UpdateBuilding(building)
}

func DeleteBuilding(id uint) error {
	return repository.DeleteBuilding(id)
}

func SetBuildingActive(id uint, active bool) error {
	return repository.SetBuildingActive(id, active)
}
