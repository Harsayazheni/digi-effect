let chartInstance;

fetch('/data')
.then(response => response.json())
.then(data => {
    const ageFilter = document.getElementById('ageFilter');
    const genderFilter = document.getElementById('genderFilter');
    const chartTypeSelect = document.getElementById('chartType');

    // Populate filters
    Array.from(new Set(data.map(d => d.Age))).sort((a,b)=>a-b).forEach(a=>{
        const option = document.createElement('option'); option.value=a; option.text=a;
        ageFilter.appendChild(option);
    });
    Array.from(new Set(data.map(d => d.Gender))).forEach(g=>{
        const option = document.createElement('option'); option.value=g; option.text=g;
        genderFilter.appendChild(option);
    });

    // Update summary stats
    function updateSummary(filteredData){
        const summaryDiv = document.getElementById('summary');
        if(filteredData.length===0){
            summaryDiv.innerHTML='<p>No data for selected filters</p>'; return;
        }
        const xValues = filteredData.map(d=>d.Study_Hours_Traditional);
        const yValues = filteredData.map(d=>d.Test_Score);

        const avgX = (xValues.reduce((a,b)=>a+b,0)/xValues.length).toFixed(2);
        const minX = Math.min(...xValues);
        const maxX = Math.max(...xValues);

        const avgY = (yValues.reduce((a,b)=>a+b,0)/yValues.length).toFixed(2);
        const minY = Math.min(...yValues);
        const maxY = Math.max(...yValues);

        summaryDiv.innerHTML = `
            <p><b>Study Hours</b> → Avg: ${avgX}, Min: ${minX}, Max: ${maxX}</p>
            <p><b>Test Score</b> → Avg: ${avgY}, Min: ${minY}, Max: ${maxY}</p>
        `;
    }

    // Render chart
    function renderChart(filteredData, chartType="scatter"){
        const ctx = document.getElementById('chart').getContext('2d');
        if(chartInstance) chartInstance.destroy();

        if(chartType === "scatter"){
            chartInstance = new Chart(ctx,{
                type:'scatter',
                data:{
                    datasets:[{
                        label:'Traditional Study Hours vs Test Score',
                        data: filteredData.map(d=>({x:d.Study_Hours_Traditional, y:d.Test_Score})),
                        backgroundColor: filteredData.map(d => 
                            d.Gender==='M' ? 'rgba(54, 162, 235, 0.6)' : 'rgba(255, 99, 132, 0.6)'
                        )
                    }]
                },
                options:{
                    responsive:true,
                    maintainAspectRatio:false,
                    plugins:{
                        tooltip:{ callbacks:{
                            label: ctx => `X: ${ctx.parsed.x}, Y: ${ctx.parsed.y}`
                        }}
                    },
                    scales:{
                        x:{title:{display:true,text:'Traditional Study Hours'}},
                        y:{title:{display:true,text:'Test Score (%)'}, min:0, max:100}
                    }
                }
            });
        } 
        else {
            // Group by Study Hours for avg scores
            const grouped = {};
            filteredData.forEach(d=>{
                if(!grouped[d.Study_Hours_Traditional]) grouped[d.Study_Hours_Traditional] = [];
                grouped[d.Study_Hours_Traditional].push(d.Test_Score);
            });

            const hours = Object.keys(grouped).map(Number).sort((a,b)=>a-b);
            const avgScores = hours.map(h=>{
                const arr = grouped[h];
                return arr.reduce((a,b)=>a+b,0)/arr.length;
            });

            chartInstance = new Chart(ctx, {
                type: chartType, // bar or line
                data: {
                    labels: hours,
                    datasets: [{
                        label: 'Avg Test Score',
                        data: avgScores,
                        backgroundColor: 'rgba(255, 99, 132, 0.6)',
                        borderColor: 'rgba(255, 99, 132, 1)',
                        fill: chartType === "line"
                    }]
                },
                options: {
                    responsive:true,
                    maintainAspectRatio:false,
                    scales: {
                        x: { title: { display:true, text:'Traditional Study Hours' } },
                        y: { title: { display:true, text:'Avg Test Score (%)' }, min:0, max:100 }
                    }
                }
            });
        }

        updateSummary(filteredData);
    }

    // Apply filters
    function filterData(){
        let filteredData = data;
        if(ageFilter.value!=='All') filteredData = filteredData.filter(d=>d.Age==ageFilter.value);
        if(genderFilter.value!=='All') filteredData = filteredData.filter(d=>d.Gender==genderFilter.value);
        renderChart(filteredData, chartTypeSelect.value);
    }

    ageFilter.addEventListener('change', filterData);
    genderFilter.addEventListener('change', filterData);
    chartTypeSelect.addEventListener('change', filterData);

    // Initial chart
    renderChart(data, chartTypeSelect.value);
});
