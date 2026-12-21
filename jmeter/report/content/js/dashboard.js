/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 5.177111716621253, "KoPercent": 94.82288828337875};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.051771117166212535, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.0, 500, 1500, "GET Pesanan per Pelanggan (FK Index)"], "isController": false}, {"data": [0.0, 500, 1500, "GET Laporan Ringkasan Bulanan"], "isController": false}, {"data": [0.0, 500, 1500, "GET Pesanan Terbaru (Keyset)"], "isController": false}, {"data": [0.0, 500, 1500, "GET Detail Pesanan Acak (PK Lookup)"], "isController": false}, {"data": [0.0, 500, 1500, "GET Pesanan Filter Tanggal"], "isController": false}, {"data": [1.0, 500, 1500, "POST Login Analis"], "isController": false}, {"data": [0.0, 500, 1500, "GET Laporan Produk Terlaris"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1835, 1740, 94.82288828337875, 4.497002724795646, 0, 87, 2.0, 4.0, 29.0, 69.0, 94.2572426546127, 95.63420179910622, 37.852381151119786], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["GET Pesanan per Pelanggan (FK Index)", 500, 500, 100.0, 1.746, 0, 4, 2.0, 3.0, 3.0, 4.0, 51.68492867479843, 50.877351664254704, 21.578255827475708], "isController": false}, {"data": ["GET Laporan Ringkasan Bulanan", 45, 45, 100.0, 2.799999999999999, 2, 5, 3.0, 4.0, 5.0, 5.0, 9.584664536741213, 9.434904153354632, 3.865689896166134], "isController": false}, {"data": ["GET Pesanan Terbaru (Keyset)", 500, 500, 100.0, 1.8920000000000015, 0, 45, 2.0, 3.0, 3.0, 5.0, 51.61556725508414, 50.80907401672345, 20.76720088778776], "isController": false}, {"data": ["GET Detail Pesanan Acak (PK Lookup)", 500, 500, 100.0, 1.713999999999998, 0, 10, 2.0, 3.0, 3.0, 4.0, 51.66356685265551, 50.856323620582764, 20.680865267875593], "isController": false}, {"data": ["GET Pesanan Filter Tanggal", 150, 150, 100.0, 2.686666666666666, 1, 8, 2.0, 4.0, 5.0, 8.0, 30.706243602865914, 30.226458546571138, 13.613900972364382], "isController": false}, {"data": ["POST Login Analis", 95, 0, 0.0, 51.54736842105263, 27, 87, 49.0, 76.0, 80.19999999999999, 87.0, 4.884318766066838, 7.660367127249358, 1.202000321336761], "isController": false}, {"data": ["GET Laporan Produk Terlaris", 45, 45, 100.0, 3.3333333333333344, 2, 7, 3.0, 5.0, 6.0, 7.0, 9.582623509369677, 9.432895017035776, 4.005237169931857], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["503/Service Unavailable", 1740, 100.0, 94.82288828337875], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1835, 1740, "503/Service Unavailable", 1740, "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": ["GET Pesanan per Pelanggan (FK Index)", 500, 500, "503/Service Unavailable", 500, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["GET Laporan Ringkasan Bulanan", 45, 45, "503/Service Unavailable", 45, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["GET Pesanan Terbaru (Keyset)", 500, 500, "503/Service Unavailable", 500, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["GET Detail Pesanan Acak (PK Lookup)", 500, 500, "503/Service Unavailable", 500, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["GET Pesanan Filter Tanggal", 150, 150, "503/Service Unavailable", 150, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["GET Laporan Produk Terlaris", 45, 45, "503/Service Unavailable", 45, "", "", "", "", "", "", "", ""], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
