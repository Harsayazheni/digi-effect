let chartInstance;

fetch('/data')
.then(response => response.json())
.then(data => {
    const ageFilter = document.getElementById('ageFilter');
    const genderFilter = document.getElementById('genderFilter');
    const chartTypeSelect = document.getElementById('chartType');
    const summaryDiv = document.getElementById('summary');

    // Populate filters
    Array.from(new Set(data.map(d => d.Age))).sort((a,b)=>a-b).forEach(a=>{
        const option = document.createElement('option');
        option.value = a; option.text = a;
        ageFilter.appendChild(option);
    });
    Array.from(new Set(data.map(d => d.Gender))).forEach(g=>{
        const option = document.createElement('option');
        option.value = g; option.text = g;
        genderFilter.appendChild(option);
    });

    // Update summary
    function updateSummary(filteredData){
        if(filteredData.length === 0){
            summaryDiv.innerHTML = '<p>No data for selected filters</p>';
            return;
        }

        const xValues = filteredData.map(d=>d.Study_Hours_Digital);
        const yValues = filteredData.map(d=>d.Test_Score);

        const avgX = (xValues.reduce((a,b)=>a+b,0)/xValues.length).toFixed(2);
        const minX = Math.min(...xValues);
        const maxX = Math.max(...xValues);

        const avgY = (yValues.reduce((a,b)=>a+b,0)/yValues.length).toFixed(2);
        const minY = Math.min(...yValues);
        const maxY = Math.max(...yValues);

        summaryDiv.innerHTML = `
            <p><b>Study Hours (Digital)</b> → Avg: ${avgX}, Min: ${minX}, Max: ${maxX}</p>
            <p><b>Test Score</b> → Avg: ${avgY}, Min: ${minY}, Max: ${maxY}</p>
        `;
    }

    // Render chart
    function renderChart(filteredData, chartType="scatter"){
        const ctx = document.getElementById('chart').getContext('2d');
        if(chartInstance) chartInstance.destroy();

        if(chartType === "scatter"){
            chartInstance = new Chart(ctx, {
                type: 'scatter',
                data: {
                    datasets: [{
                        label: 'Digital Study Hours vs Test Score',
                        data: filteredData.map(d=>({x:d.Study_Hours_Digital, y:d.Test_Score})),
                        backgroundColor: 'rgba(54, 162, 235, 0.6)'
                    }]
                },
                options: {
                    responsive:true,
                    maintainAspectRatio:false,
                    scales: {
                        x: { title: { display: true, text: 'Study Hours (Digital)' } },
                        y: { title: { display: true, text: 'Test Score (%)' }, min:0, max:100 }
                    }
                }
            });
        }
        else {
            // Group by Study Hours for avg scores
            const grouped = {};
            filteredData.forEach(d=>{
                if(!grouped[d.Study_Hours_Digital]) grouped[d.Study_Hours_Digital] = [];
                grouped[d.Study_Hours_Digital].push(d.Test_Score);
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
                        x: { title: { display: true, text: 'Study Hours (Digital)' } },
                        y: { title: { display: true, text: 'Avg Test Score (%)' }, min:0, max:100 }
                    }
                }
            });
        }

        updateSummary(filteredData);
    }

    // Filtering function
    function filterData(){
        const selectedAge = ageFilter.value;
        const selectedGender = genderFilter.value;
        const chartType = chartTypeSelect.value;

        let filteredData = data;
        if(selectedAge!=="All") filteredData = filteredData.filter(d=>d.Age==selectedAge);
        if(selectedGender!=="All") filteredData = filteredData.filter(d=>d.Gender==selectedGender);

        renderChart(filteredData, chartType);
    }

    // Event listeners
    ageFilter.addEventListener('change', filterData);
    genderFilter.addEventListener('change', filterData);
    chartTypeSelect.addEventListener('change', filterData);

    // Initial render
    renderChart(data, chartTypeSelect.value);
});
