from flask import Flask, render_template, jsonify
import pandas as pd

app = Flask(__name__)


df = pd.read_csv('dataset.csv')

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/data')
def data():
    return jsonify(df.to_dict(orient='records'))


@app.route('/digital-hours')
def digital_hours():
    return render_template('digital_hours.html')

@app.route('/engagement')
def engagement():
    return render_template('engagement.html')

@app.route('/satisfaction')
def satisfaction():
    return render_template('satisfaction.html')

@app.route('/attendance')
def attendance():
    return render_template('attendance.html')

@app.route('/traditional-hours')
def traditional_hours():
    return render_template('traditional_hours.html')

if __name__ == '__main__':
    app.run(debug=True)
