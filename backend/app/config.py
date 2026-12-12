from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_prefix="PORTFOLIO_", extra="ignore")

    database_url: str = "postgresql+psycopg2://portfolio:portfolio@localhost:5432/portfolio"
    jwt_secret: str = "change-me"
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 1440
    admin_password: str = "change-me"
    media_dir: str = "media"


settings = Settings()
