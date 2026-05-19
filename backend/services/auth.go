package services

import (
	"mdms/models"
	"mdms/repository"
	"time"

	"github.com/golang-jwt/jwt/v5"
	"os"
)

var jwtSecret []byte

func init() {
	jwtSecret = []byte(os.Getenv("JWT_SECRET"))
}

type Claims struct {
	UserID uint   `json:"user_id"`
	Email  string `json:"email"`
	Role   string `json:"role"`
	jwt.RegisteredClaims
}

func GenerateJWT(user *models.User) (string, error) {
	expirationTime := time.Now().Add(24 * time.Hour)

	claims := &Claims{
		UserID: user.ID,
		Email:  user.Email,
		Role:   string(user.Role),
		RegisteredClaims: jwt.RegisteredClaims{
			ExpiresAt: jwt.NewNumericDate(expirationTime),
			IssuedAt:  jwt.NewNumericDate(time.Now()),
			Issuer:    "mdms",
		},
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	tokenString, err := token.SignedString(jwtSecret)
	if err != nil {
		return "", err
	}

	return tokenString, nil
}

func ValidateJWT(tokenString string) (*Claims, error) {
	claims := &Claims{}

	token, err := jwt.ParseWithClaims(tokenString, claims, func(token *jwt.Token) (interface{}, error) {
		return jwtSecret, nil
	})

	if err != nil {
		return nil, err
	}

	if !token.Valid {
		return nil, err
	}

	return claims, nil
}

func AuthenticateUser(email, password string) (*models.User, string, error) {
	user, err := repository.FindUserByEmail(email)
	if err != nil {
		return nil, "", err
	}

	if !user.Active {
		return nil, "", err
	}

	if !user.CheckPassword(password) {
		return nil, "", err
	}

	token, err := GenerateJWT(user)
	if err != nil {
		return nil, "", err
	}

	return user, token, nil
}

func CreateUser(user *models.User) error {
	return repository.CreateUser(user)
}

func GetUserByID(id uint) (*models.User, error) {
	return repository.FindUserByID(id)
}

func GetAllUsers() ([]models.User, error) {
	return repository.GetAllUsers()
}

func UpdateUser(user *models.User) error {
	return repository.UpdateUser(user)
}

func DeleteUser(id uint) error {
	return repository.DeleteUser(id)
}
