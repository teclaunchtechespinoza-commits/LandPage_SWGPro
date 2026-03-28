from fastapi import FastAPI, APIRouter
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List
import uuid
from datetime import datetime, timezone
from contextlib import asynccontextmanager


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection pool configuration for better performance
mongo_url = os.environ['MONGO_URL']
db_name = os.environ['DB_NAME']

# Connection pool settings for optimized performance
client = AsyncIOMotorClient(
    mongo_url,
    maxPoolSize=50,  # Maximum number of connections in the pool
    minPoolSize=10,  # Minimum number of connections to maintain
    serverSelectionTimeoutMS=5000,  # Timeout for server selection
    socketTimeoutMS=45000,  # Socket timeout in milliseconds
    connectTimeoutMS=20000,  # Connection timeout in milliseconds
    retryWrites=True,  # Enable retry writes for better reliability
    retryReads=True,  # Enable retry reads for better reliability
)
db = client[db_name]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Define Models
class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")  # Ignore MongoDB's _id field
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StatusCheckCreate(BaseModel):
    client_name: str

# Add your routes to the router instead of directly to app
@api_router.get("/")
async def root():
    return {"message": "Hello World"}

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.model_dump()
    status_obj = StatusCheck(**status_dict)
    
    # Convert to dict and serialize datetime to ISO string for MongoDB
    doc = status_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    
    _ = await db.status_checks.insert_one(doc)
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks(limit: int = 100, skip: int = 0):
    """
    Get status checks with pagination support for better performance.
    
    Args:
        limit: Maximum number of records to return (default: 100, max: 1000)
        skip: Number of records to skip for pagination (default: 0)
    """
    # Limit the maximum number of records to prevent performance issues
    limit = min(limit, 1000)
    
    # Query with projection and pagination
    cursor = db.status_checks.find(
        {}, 
        {"_id": 0}  # Exclude MongoDB's _id field
    ).sort("timestamp", -1).skip(skip).limit(limit)
    
    status_checks = await cursor.to_list(length=limit)
    
    # Convert ISO string timestamps back to datetime objects
    for check in status_checks:
        if isinstance(check['timestamp'], str):
            check['timestamp'] = datetime.fromisoformat(check['timestamp'])
    
    return status_checks

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Create indexes for better query performance
@app.on_event("startup")
async def create_indexes():
    """Create database indexes on startup for optimized query performance."""
    try:
        # Create index on client_name for faster filtering
        await db.status_checks.create_index("client_name", background=True)
        # Create index on timestamp for time-based queries
        await db.status_checks.create_index("timestamp", background=True)
        # Create compound index for combined queries
        await db.status_checks.create_index([("client_name", 1), ("timestamp", -1)], background=True)
        logger.info("Database indexes created successfully")
    except Exception as e:
        logger.error(f"Error creating indexes: {e}")

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()