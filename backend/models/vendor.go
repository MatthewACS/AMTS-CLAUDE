package models

import (
	"time"
)

type Vendor struct {
	ID          uint      `gorm:"primary_key" json:"id"`
	VendorCode  string    `gorm:"size:100;unique;not null" json:"vendor_code"`
	VendorName  string    `gorm:"size:255;not null" json:"vendor_name"`
	Email       string    `gorm:"size:255" json:"email"`
	Phone       string    `gorm:"size:50" json:"phone"`
	Address     string    `json:"address"`
	Active      bool      `gorm:"default:true" json:"active"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
}
