let chartInstance;

fetch('/data')
.then(response => response.json())
.then(data => {
    const ageFilter = document.getElementById('ageFilter');
    const genderFilter = document.getElementById('genderFilter');


    Array.from(new Set(data.map(d => d.Age))).sort((a,b)=>a-b).forEach(a=>{
        const option = document.createElement('option'); option.value=a; option.text=a;
        ageFilter.appendChild(option);
    });
    Array.from(new Set(data.map(d => d.Gender))).forEach(g=>{
        const option = document.createElement('option'); option.value=g; option.text=g;
        genderFilter.appendChild(option);
    });

    function updateSummary(filteredData){
        const summaryDiv = document.getElementById('summary');
        if(filteredData.length===0){ summaryDiv.innerHTML='<p>No data for selected filters</p>'; return; }

        const xValues = filteredData.map(d=>d.Engagement_Score);
        const yValues = filteredData.map(d=>d.Test_Score);

        const avgX = (xValues.reduce((a,b)=>a+b,0)/xValues.length).toFixed(2);
        const minX = Math.min(...xValues);
        const maxX = Math.max(...xValues);

        const avgY = (yValues.reduce((a,b)=>a+b,0)/yValues.length).toFixed(2);
        const minY = Math.min(...yValues);
        const maxY = Math.max(...yValues);

        summaryDiv.innerHTML = `
            <p>Average: X=${avgX}, Y=${avgY}</p>
            <p>Min: X=${minX}, Y=${minY}</p>
            <p>Max: X=${maxX}, Y=${maxY}</p>
        `;
    }

    function renderChart(filteredData){
        const ctx = document.getElementById('chart').getContext('2d');
        if(chartInstance) chartInstance.destroy();

        chartInstance = new Chart(ctx,{
            type:'scatter',
            data:{
                datasets:[{
                    label:'Engagement Score vs Test Score',
                    data: filteredData.map(d=>({x:d.Engagement_Score, y:d.Test_Score})),
                    backgroundColor: filteredData.map(d=>d.Gender==='M'?'rgba(54,162,235,0.6)':'rgba(255,99,132,0.6)')
                }]
            },
            options:{
                responsive:true,
                maintainAspectRatio:false,
                plugins:{ tooltip:{ callbacks:{ label: ctx=>`X: ${ctx.parsed.x}, Y: ${ctx.parsed.y}` } } },
                scales:{ x:{title:{display:true,text:'Engagement Score'}}, y:{title:{display:true,text:'Test Score (%)'}, min:0, max:100} }
            }
        });

        updateSummary(filteredData);
    }

    function filterData(){
        let filteredData = data;
        if(ageFilter.value!=='All') filteredData = filteredData.filter(d=>d.Age==ageFilter.value);
        if(genderFilter.value!=='All') filteredData = filteredData.filter(d=>d.Gender==genderFilter.value);
        renderChart(filteredData);
    }

    ageFilter.addEventListener('change', filterData);
    genderFilter.addEventListener('change', filterData);

    renderChart(data);
});
