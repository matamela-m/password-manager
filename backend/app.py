from flask import Flask, request, jsonify
from flask_cors import CORS
from password_manager import PasswordManager

app = Flask(__name__)
CORS(app)

pm = PasswordManager()

@app.route("/create", methods=["POST"])
def create():
    pm.create_vault(request.json["master_password"])
    return jsonify(success=True)

@app.route("/unlock", methods=["POST"])
def unlock():
    success = pm.unlock(request.json["master_password"])
    return jsonify(success=success)

@app.route("/generate", methods=["POST"])
def generate():
    pwd = pm.generate_password(
        request.json.get("length", 16),
        request.json.get("symbols", True)
    )
    return jsonify(password=pwd)

@app.route("/add", methods=["POST"])
def add():
    pwd = pm.add_entry(
        request.json["service"],
        request.json["username"],
        request.json.get("password")
    )
    return jsonify(success=True, password=pwd)

@app.route("/entries", methods=["GET"])
def entries():
    return jsonify(pm.list_entries())

@app.route("/entry/<service>", methods=["GET"])
def entry(service):
    return jsonify(pm.get_entry(service) or {})

@app.route("/delete/<service>", methods=["DELETE"])
def delete(service):
    pm.delete_entry(service)
    return jsonify(success=True)

app.run(debug=True)
