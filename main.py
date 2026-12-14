
from fastapi import FastAPI

from controllers.auth_controller import router as auth_router


app = FastAPI(
    title="AI Project API",
    description="AI Project Authentication Backend",
    version="1.0.0"
)


@app.get("/")
def root():

    return {
        "message": "Welcome to AI Project Backend"
    }


app.include_router(auth_router)
