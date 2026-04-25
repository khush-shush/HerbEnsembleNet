# Medicinal Plant Stack Frontend

Standalone frontend plus backend scaffold for the notebook `3modelstack (1).ipynb`.

Files:

- `index.html` - main dashboard
- `styles.css` - visual design and responsive layout
- `app.js` - notebook metrics, upload UI, and API integration
- `backend/` - FastAPI prediction scaffold

Open `index.html` in a browser to view the frontend.

For real predictions:

1. Install Python 3.10 or 3.11
2. Install `backend/requirements.txt`
3. Export a trained plant model to `backend/models/model.keras` or `backend/models/model.h5`
4. Replace `backend/models/class_names.json` with the full class list from training
5. Start the API with:

```powershell
uvicorn app:app --reload --host 127.0.0.1 --port 8000
```

from the `backend` folder
