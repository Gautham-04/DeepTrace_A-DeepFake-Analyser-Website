import pytest
from httpx import AsyncClient
from main import app
from pathlib import Path
@pytest.mark.asyncio
@pytest.mark.api
async def test_health_endpoint():
    async with AsyncClient(app=app, base_url='http://test') as client:
        response = await client.get('/api/v1/health')
    assert response.status_code == 200
    data = response.json()
    assert 'status' in data
    assert data['status'] == 'healthy'
@pytest.mark.asyncio
@pytest.mark.api
async def test_image_upload_invalid_file():
    async with AsyncClient(app=app, base_url='http://test') as client:
        # Upload a text file as image — should fail validation
        response = await client.post(
            '/api/v1/analyze/image',
            files={'file': ('test.txt', b'not an image', 'text/plain')}
        )
    assert response.status_code == 422
@pytest.mark.asyncio
@pytest.mark.api
async def test_model_info_endpoint():
    async with AsyncClient(app=app, base_url='http://test') as client:
        response = await client.get('/api/v1/model/info')
    assert response.status_code == 200
    data = response.json()
    assert 'models' in data
    assert len(data['models']) > 0
## **14.3 Run Tests**
# Activate virtual environment first
.\venv\Scripts\Activate.ps1
# Run all tests
pytest
# Run only API tests
pytest -m api
# Run with coverage report
pip install pytest-cov
pytest --cov=app --cov-report=html
# View coverage in browser
Start-Process htmlcov\index.html
# Run specific test file
pytest app/tests/test_api.py -v
