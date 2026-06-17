from app import create_app

app = create_app()

if __name__ == '__main__':
    # Running backend on port 5001 to prevent conflicts with port 8080 (which serves the frontend)
    app.run(host='0.0.0.0', port=5001, debug=True)
