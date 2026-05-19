package seeders

import (
	"mdms/config"
	"mdms/models"
	"time"

	"golang.org/x/crypto/bcrypt"
)

func SeedDatabase() {
	seedUsers()
	seedAreas()
	seedBuildings()
	seedFloors()
	seedRooms()
	seedVendors()
	seedGroups()
	seedSubGroups()
	seedCategories()
	seedClasses()
	seedSubClasses()
}

func seedGroups() {
	var count int
	config.DB.Model(&models.Group{}).Count(&count)
	if count > 0 {
		return
	}

	groups := []models.Group{
		{Code: "GRP-001", GroupName: "Elektronik", Active: true, CreatedAt: time.Now(), UpdatedAt: time.Now()},
		{Code: "GRP-002", GroupName: "Mechanical", Active: true, CreatedAt: time.Now(), UpdatedAt: time.Now()},
		{Code: "GRP-003", GroupName: "Electrical", Active: true, CreatedAt: time.Now(), UpdatedAt: time.Now()},
	}

	for _, group := range groups {
		config.DB.Create(&group)
	}
}

func seedSubGroups() {
	var count int
	config.DB.Model(&models.SubGroup{}).Count(&count)
	if count > 0 {
		return
	}

	subGroups := []models.SubGroup{
		{GroupID: 1, Code: "SUB-001", SubGroupName: "Laptop", Active: true, CreatedAt: time.Now(), UpdatedAt: time.Now()},
		{GroupID: 1, Code: "SUB-002", SubGroupName: "Printer", Active: true, CreatedAt: time.Now(), UpdatedAt: time.Now()},
		{GroupID: 2, Code: "SUB-003", SubGroupName: "Motor", Active: true, CreatedAt: time.Now(), UpdatedAt: time.Now()},
	}

	for _, subGroup := range subGroups {
		config.DB.Create(&subGroup)
	}
}

func seedCategories() {
	var count int
	config.DB.Model(&models.Category{}).Count(&count)
	if count > 0 {
		return
	}

	categories := []models.Category{
		{SubGroupID: 1, Code: "CAT-001", CategoryName: "Notebook", Active: true, CreatedAt: time.Now(), UpdatedAt: time.Now()},
		{SubGroupID: 1, Code: "CAT-002", CategoryName: "Desktop", Active: true, CreatedAt: time.Now(), UpdatedAt: time.Now()},
		{SubGroupID: 2, Code: "CAT-003", CategoryName: "Inkjet", Active: true, CreatedAt: time.Now(), UpdatedAt: time.Now()},
	}

	for _, category := range categories {
		config.DB.Create(&category)
	}
}

func seedClasses() {
	var count int
	config.DB.Model(&models.Class{}).Count(&count)
	if count > 0 {
		return
	}

	classes := []models.Class{
		{CategoryID: 1, Code: "CLS-001", ClassName: "Ultrabook", Active: true, CreatedAt: time.Now(), UpdatedAt: time.Now()},
		{CategoryID: 1, Code: "CLS-002", ClassName: "Gaming Laptop", Active: true, CreatedAt: time.Now(), UpdatedAt: time.Now()},
		{CategoryID: 2, Code: "CLS-003", ClassName: "All-in-One", Active: true, CreatedAt: time.Now(), UpdatedAt: time.Now()},
	}

	for _, class := range classes {
		config.DB.Create(&class)
	}
}

func seedSubClasses() {
	var count int
	config.DB.Model(&models.SubClass{}).Count(&count)
	if count > 0 {
		return
	}

	subClasses := []models.SubClass{
		{ClassID: 1, Code: "SCL-001", SubClassName: "13 inch", Active: true, CreatedAt: time.Now(), UpdatedAt: time.Now()},
		{ClassID: 1, Code: "SCL-002", SubClassName: "15 inch", Active: true, CreatedAt: time.Now(), UpdatedAt: time.Now()},
		{ClassID: 2, Code: "SCL-003", SubClassName: "RTX 3060", Active: true, CreatedAt: time.Now(), UpdatedAt: time.Now()},
	}

	for _, subClass := range subClasses {
		config.DB.Create(&subClass)
	}
}

func seedUsers() {
	var count int
	config.DB.Model(&models.User{}).Count(&count)
	if count > 0 {
		return
	}

	passwordHash, err := bcrypt.GenerateFromPassword([]byte("admin123"), bcrypt.DefaultCost)
	if err != nil {
		panic(err)
	}

	admin := models.User{
		FullName:  "Admin User",
		Email:     "admin@mdms.com",
		Password:  string(passwordHash),
		Role:      models.RoleAdmin,
		Active:    true,
		CreatedAt: time.Now(),
		UpdatedAt: time.Now(),
	}

	user := models.User{
		FullName:  "Test User",
		Email:     "user@mdms.com",
		Password:  string(passwordHash),
		Role:      models.RoleUser,
		Active:    true,
		CreatedAt: time.Now(),
		UpdatedAt: time.Now(),
	}

	config.DB.Create(&admin)
	config.DB.Create(&user)
}

func seedAreas() {
	var count int
	config.DB.Model(&models.Area{}).Count(&count)
	if count > 0 {
		return
	}

	areas := []models.Area{
		{Code: "AREA-001", AreaName: "Jakarta Pusat", Active: true, CreatedAt: time.Now(), UpdatedAt: time.Now()},
		{Code: "AREA-002", AreaName: "Jakarta Selatan", Active: true, CreatedAt: time.Now(), UpdatedAt: time.Now()},
		{Code: "AREA-003", AreaName: "Jakarta Utara", Active: true, CreatedAt: time.Now(), UpdatedAt: time.Now()},
	}

	for _, area := range areas {
		config.DB.Create(&area)
	}
}

func seedBuildings() {
	var count int
	config.DB.Model(&models.Building{}).Count(&count)
	if count > 0 {
		return
	}

	buildings := []models.Building{
		{AreaID: 1, Code: "BDG-001", BuildingName: "Gedung A", Active: true, CreatedAt: time.Now(), UpdatedAt: time.Now()},
		{AreaID: 1, Code: "BDG-002", BuildingName: "Gedung B", Active: true, CreatedAt: time.Now(), UpdatedAt: time.Now()},
		{AreaID: 2, Code: "BDG-003", BuildingName: "Gedung C", Active: true, CreatedAt: time.Now(), UpdatedAt: time.Now()},
	}

	for _, building := range buildings {
		config.DB.Create(&building)
	}
}

func seedFloors() {
	var count int
	config.DB.Model(&models.Floor{}).Count(&count)
	if count > 0 {
		return
	}

	floors := []models.Floor{
		{BuildingID: 1, Code: "FLR-001", FloorName: "Lantai 1", Active: true, CreatedAt: time.Now(), UpdatedAt: time.Now()},
		{BuildingID: 1, Code: "FLR-002", FloorName: "Lantai 2", Active: true, CreatedAt: time.Now(), UpdatedAt: time.Now()},
		{BuildingID: 2, Code: "FLR-003", FloorName: "Lantai 1", Active: true, CreatedAt: time.Now(), UpdatedAt: time.Now()},
	}

	for _, floor := range floors {
		config.DB.Create(&floor)
	}
}

func seedRooms() {
	var count int
	config.DB.Model(&models.Room{}).Count(&count)
	if count > 0 {
		return
	}

	rooms := []models.Room{
		{FloorID: 1, Code: "RM-001", RoomName: "Ruangan 101", Capacity: 10, Active: true, CreatedAt: time.Now(), UpdatedAt: time.Now()},
		{FloorID: 1, Code: "RM-002", RoomName: "Ruangan 102", Capacity: 15, Active: true, CreatedAt: time.Now(), UpdatedAt: time.Now()},
		{FloorID: 2, Code: "RM-003", RoomName: "Ruangan 201", Capacity: 8, Active: true, CreatedAt: time.Now(), UpdatedAt: time.Now()},
	}

	for _, room := range rooms {
		config.DB.Create(&room)
	}
}

func seedVendors() {
	var count int
	config.DB.Model(&models.Vendor{}).Count(&count)
	if count > 0 {
		return
	}

	vendors := []models.Vendor{
		{VendorCode: "VND-001", VendorName: "PT. Supplier Indah", Email: "info@supplierindah.com", Phone: "021-12345678", Address: "Jl. Supplier No. 1", Active: true, CreatedAt: time.Now(), UpdatedAt: time.Now()},
		{VendorCode: "VND-002", VendorName: "CV. Jaya Abadi", Email: "jaya@jayaabadi.com", Phone: "021-87654321", Address: "Jl. Abadi No. 2", Active: true, CreatedAt: time.Now(), UpdatedAt: time.Now()},
	}

	for _, vendor := range vendors {
		config.DB.Create(&vendor)
	}
}
