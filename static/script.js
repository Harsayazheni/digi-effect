
fetch('/data')
    .then(response => response.json())
    .then(data => {
        const digitalHours = data.map(d => d.Study_Hours_Digital);
        const testScores = data.map(d => d.Test_Score);

        const ctx = document.getElementById('testScoreChart').getContext('2d');
        const chart = new Chart(ctx, {
            type: 'scatter',
            data: {
                datasets: [{
                    label: 'Digital Study Hours vs Test Score',
                    data: digitalHours.map((hours, i) => ({ x: hours, y: testScores[i] })),
                    backgroundColor: 'rgba(75, 192, 192, 0.6)'
                }]
            },
            options: {
                scales: {
                    x: { title: { display: true, text: 'Study Hours (Digital)' } },
                    y: { title: { display: true, text: 'Test Score (%)' }, min: 0, max: 100 }
                }
            }
        });
    });
