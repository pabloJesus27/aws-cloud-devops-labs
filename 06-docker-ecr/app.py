from flask import Flask
from datetime import datetime
import socket

app = Flask(__name__)


@app.route("/")
def home():
    return {
        "mensaje": "Hola desde mi app en Docker",
        "hostname": socket.gethostname(),
        "hora": datetime.utcnow().isoformat(),
    }


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)
