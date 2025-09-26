let chartInstance;

fetch('/data')
.then(response => response.json())
.then(data => {

    function calculateSummary(){
        const summaryDiv = document.getElementById('summary');
        const levels = data.map(d=>d.Satisfaction_Level);
        const avg = (levels.reduce((a,b)=>a+b,0)/levels.length).toFixed(2);

        summaryDiv.innerHTML = `
            <p>Average Satisfaction: ${avg}</p>
        `;
    }

    function renderChart(){
        const ctx = document.getElementById('chart').getContext('2d');
        if(chartInstance) chartInstance.destroy();

        const counts = {};
        data.forEach(d => counts[d.Satisfaction_Level] = (counts[d.Satisfaction_Level]||0)+1);

        chartInstance = new Chart(ctx,{
            type:'bar',
            data:{
                labels: Object.keys(counts),
                datasets:[{
                    label:'Satisfaction Level Counts',
                    data: Object.values(counts),
                    backgroundColor:'rgba(75,192,192,0.6)'
                }]
            },
            options:{
                responsive:true,
                maintainAspectRatio:false,
                plugins:{ tooltip:{ enabled:true } },
                scales:{
                    y:{title:{display:true,text:'Number of Students'}, beginAtZero:true},
                    x:{title:{display:true,text:'Satisfaction Level'}}
                }
            }
        });

        calculateSummary();
    }

    renderChart();
});
