package services

import (
	"mdms/models"
	"mdms/repository"
)

func CreateSubGroup(subGroup *models.SubGroup) error {
	return repository.CreateSubGroup(subGroup)
}

func GetSubGroupByID(id uint) (*models.SubGroup, error) {
	return repository.FindSubGroupByID(id)
}

func GetAllSubGroups(page, limit int, search string, active *bool, groupID *uint, sort, order string) ([]models.SubGroup, int, error) {
	return repository.GetAllSubGroups(page, limit, search, active, groupID, sort, order)
}

func UpdateSubGroup(subGroup *models.SubGroup) error {
	return repository.UpdateSubGroup(subGroup)
}

func DeleteSubGroup(id uint) error {
	return repository.DeleteSubGroup(id)
}

func SetSubGroupActive(id uint, active bool) error {
	return repository.SetSubGroupActive(id, active)
}
