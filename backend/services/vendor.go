package services

import (
	"mdms/models"
	"mdms/repository"
)

func CreateVendor(vendor *models.Vendor) error {
	return repository.CreateVendor(vendor)
}

func GetVendorByID(id uint) (*models.Vendor, error) {
	return repository.FindVendorByID(id)
}

func GetAllVendors(page, limit int, search string, active *bool, sort, order string) ([]models.Vendor, int, error) {
	return repository.GetAllVendors(page, limit, search, active, sort, order)
}

func UpdateVendor(vendor *models.Vendor) error {
	return repository.UpdateVendor(vendor)
}

func DeleteVendor(id uint) error {
	return repository.DeleteVendor(id)
}

func SetVendorActive(id uint, active bool) error {
	return repository.SetVendorActive(id, active)
}
