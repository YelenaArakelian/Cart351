/* PLEASE DO NOT CHANGE THIS FRAMEWORK ....
the get requests are all implemented and working ... 
so there is no need to alter ANY of the existing code: 
rather you just ADD your own ... */

window.onload = function () {
  document.querySelector("#queryChoice").selectedIndex = 0;
  //create once :)
  let description = document.querySelector("#Ex4_title");
  //array to hold the dataPoints
  let dataPoints = [];

  // /**** GeT THE DATA initially :: default view *******/
  // /*** no need to change this one  **/
  runQueryDefault("onload");

  /***** Get the data from drop down selection ****/
  let querySelectDropDown = document.querySelector("#queryChoice");

  querySelectDropDown.onchange = function () {
    console.log(this.value);
    let copyVal = this.value;
    console.log(copyVal);
    runQuery(copyVal);
  };

  /******************* RUN QUERY***************************  */
  async function runQuery(queryPath) {
    // // //build the url -end point
    const url = `/${queryPath}`;
    try {
      let res = await fetch(url);
      let resJSON = await res.json();
      console.log(resJSON);

      //reset the
      document.querySelector("#childOne").innerHTML = "";
      description.textContent = "";
      document.querySelector("#parent-wrapper").style.background =
        "rgba(51,102,255,.2)";

      switch (queryPath) {
        case "default": {
          displayAsDefault(resJSON);
          break;
        }
        case "one": {
          //sabine done
          displayInCirclularPattern(resJSON);
          break;
        }
        case "two": {
          //sabine done
          displayByGroups(resJSON, "weather", "eventName");
          break;
        }
        /***** TO DO FOR EXERCISE 4 *************************
         ** 1: Once you have implemented the mongodb query in server.py,
         ** you will receive it from the get request (THE FETCH HAS ALREADY BEEN IMPLEMENTED:: SEE ABOVE)
         ** and will automatically will enter into the correct select case
         **  - based on the value that the user chose from the drop down list...)
         ** You need to design and call a custom display function FOR EACH query that you construct ...
         ** 4 queries - I want 4 UNIQUE display functions - you can use the ones I created
         ** as inspiration ONLY - DO NOT just copy and change colors ... experiment, explore, change ...
         ** you can create your own custom objects - but NO images, video or sound... (will get 0).
         ** bonus: if your visualizations(s) are interactive or animate.
         ****/
        case "three": {
          console.log("three");
          displayMoodBubbles(resJSON);
          break;
        }
        case "four": {
          console.log("four");
          displayEventSkyline(resJSON);
          break;
        }

        case "five": {
          console.log("five");
          displayEmotionalFlow(resJSON);
          break;
        }
        case "six": {
          console.log("six");
          displayMoodMosaic(resJSON);
          break;
        }
        default: {
          console.log("default case");
          break;
        }
      } //switch
    } catch (err) {
      console.log(err);
    }
  }
  //will make a get request for the data ...

  /******************* RUN DEFAULT QUERY***************************  */
  async function runQueryDefault(queryPath) {
    // // //build the url -end point
    const url = `/${queryPath}`;
    try {
      let res = await fetch(url);
      let resJSON = await res.json();
      console.log(resJSON);
      displayAsDefault(resJSON);
    } catch (err) {
      console.log(err);
    }
  }
  /*******************DISPLAY AS GROUP****************************/

  function displayByGroups(resultObj, propOne, propTwo) {
    dataPoints = [];
    let finalHeight = 0;
    //order by WEATHER and Have the event names as the color  ....

    //set background of parent ... for fun ..
    document.querySelector("#parent-wrapper").style.background =
      "rgba(51, 153, 102,1)";
    description.textContent = "BY WEATHER AND ALSO HAVE EVENT NAMES {COLOR}";
    description.style.color = "rgb(179, 230, 204)";

    let coloredEvents = {};
    let resultSet = resultObj.results;

    //reget
    let possibleEvents = resultObj.events;
    let possibleColors = [
      "rgb(198, 236, 217)",
      "rgb(179, 230, 204)",
      "rgb(159, 223, 190)",
      "rgb(140, 217, 177)",
      "rgb(121, 210, 164)",
      "rgb(102, 204, 151)",
      "rgb(83, 198, 138)",
      "rgb(64, 191, 125)",
      "rgb(255, 204, 179)",
      "rgb(255, 170, 128)",
      "rgb(255, 153, 102)",
      "rgb(255, 136, 77)",
      "rgb(255, 119, 51)",
      "rgb(255, 102, 26)",
      "rgb(255, 85, 0)",
      "rgb(230, 77, 0)",
      "rgb(204, 68, 0)",
    ];

    for (let i = 0; i < possibleColors.length; i++) {
      coloredEvents[possibleEvents[i]] = possibleColors[i];
    }

    let offsetX = 20;
    let offsetY = 150;
    // find the weather of the first one ...
    let currentGroup = resultSet[0][propOne];
    console.log(currentGroup);
    let xPos = offsetX;
    let yPos = offsetY;

    for (let i = 0; i < resultSet.length - 1; i++) {
      dataPoints.push(
        new myDataPoint(
          resultSet[i].dataId,
          resultSet[i].day,
          resultSet[i].weather,
          resultSet[i].start_mood,
          resultSet[i].after_mood,
          resultSet[i].after_mood_strength,
          resultSet[i].event_affect_strength,
          resultSet[i].event_name,
          //map to the EVENT ...
          coloredEvents[resultSet[i].event_name],
          //last parameter is where should this go...
          document.querySelector("#childOne"),
          //which css style///
          "point_two",
        ),
      );

      /** check if we have changed group ***/
      if (resultSet[i][propOne] !== currentGroup) {
        //update
        currentGroup = resultSet[i][propOne];
        offsetX += 150;
        offsetY = 150;
        xPos = offsetX;
        yPos = offsetY;
      }
      // if not just keep on....
      else {
        if (i % 10 === 0 && i !== 0) {
          xPos = offsetX;
          yPos = yPos + 15;
        } else {
          xPos = xPos + 15;
        }
      } //end outer else

      dataPoints[i].update(xPos, yPos);
      finalHeight = yPos;
    } //for

    document.querySelector("#childOne").style.height = `${finalHeight + 20}px`;
  } //function

  /*****************DISPLAY IN CIRCUlAR PATTERN:: <ONE>******************************/
  function displayInCirclularPattern(resultOBj) {
    //reset
    dataPoints = [];
    let xPos = 0;
    let yPos = 0;
    //for circle drawing
    let angle = 0;
    let centerX = window.innerWidth / 2;
    let centerY = 350;

    let scalar = 300;
    let yHeight = Math.cos(angle) * scalar + centerY;

    let resultSet = resultOBj.results;
    let coloredMoods = {};

    let possibleMoods = resultOBj.moods;
    let possibleColors = [
      "rgba(0, 64, 255,.5)",
      "rgba(26, 83, 255,.5)",
      "rgba(51, 102, 255,.7)",
      "rgba(51, 102, 255,.4)",
      "rgba(77, 121,255,.6)",
      "rgba(102, 140, 255,.6)",
      "rgba(128, 159, 255,.4)",
      "rgba(153, 179, 255,.3)",
      "rgba(179, 198, 255,.6)",
      "rgba(204, 217, 255,.4)",
    ];

    for (let i = 0; i < possibleMoods.length; i++) {
      coloredMoods[possibleMoods[i]] = possibleColors[i];
    }

    //set background of parent ... for fun ..
    document.querySelector("#parent-wrapper").style.background =
      "rgba(0, 26, 102,1)";
    description.textContent = "BY AFTER MOOD";
    description.style.color = "rgba(0, 64, 255,.5)";

    for (let i = 0; i < resultSet.length - 1; i++) {
      dataPoints.push(
        new myDataPoint(
          resultSet[i].dataId,
          resultSet[i].day,
          resultSet[i].weather,
          resultSet[i].start_mood,
          resultSet[i].after_mood,
          resultSet[i].after_mood_strength,
          resultSet[i].event_affect_strength,
          resultSet[i].event_name,
          //map to the day ...
          coloredMoods[resultSet[i].after_mood],
          //last parameter is where should this go...
          document.querySelector("#childOne"),
          //which css style///
          "point_two",
        ),
      );
      /*** circle drawing ***/
      xPos = Math.sin(angle) * scalar + centerX;
      yPos = Math.cos(angle) * scalar + centerY;
      angle += 0.13;

      if (angle > 2 * Math.PI) {
        angle = 0;
        scalar -= 20;
      }
      dataPoints[i].update(xPos, yPos);
    } //for

    document.querySelector("#childOne").style.height = `${yHeight}px`;
  } //function

  function displayMoodBubbles(resultObj) {
    let resultSet = resultObj.results;
    let parent = document.querySelector("#childOne");
    let moodCounts = {};

    // Count each mood
    for (let i = 0; i < resultSet.length; i++) {
      let mood = resultSet[i].after_mood;

      if (moodCounts[mood] === undefined) {
        moodCounts[mood] = 0;
      }

      moodCounts[mood]++;
    }

    // Arrange the bubbles
    parent.style.display = "flex";
    parent.style.flexDirection = "row";
    parent.style.flexWrap = "wrap";
    parent.style.justifyContent = "center";
    parent.style.alignItems = "center";
    parent.style.gap = "20px";
    parent.style.height = "300px";

    // Find the smallest and largest counts
    let counts = Object.values(moodCounts);
    let minCount = Math.min(...counts);
    let maxCount = Math.max(...counts);

    // Create the bubbles
    for (let mood in moodCounts) {
      let count = moodCounts[mood];

      let minSize = 80;
      let maxSize = 180;
      let size;

      // Calculate bubble size
      if (maxCount === minCount) {
        size = 120;
      } else {
        size =
          minSize +
          ((count - minCount) / (maxCount - minCount)) * (maxSize - minSize);
      }

      let bubble = document.createElement("div");

      // Style the bubble
      bubble.style.width = size + "px";
      bubble.style.height = size + "px";
      bubble.style.borderRadius = "50%";
      bubble.style.backgroundColor = "lightblue";
      bubble.style.flexShrink = "0";

      // Center the text
      bubble.style.display = "flex";
      bubble.style.justifyContent = "center";
      bubble.style.alignItems = "center";
      bubble.style.textAlign = "center";
      bubble.style.fontSize = "14px";

      bubble.textContent = mood + ": " + count;

      // Hover animation
      bubble.style.transition = "0.3s";

      bubble.onmouseenter = function () {
        bubble.style.transform = "scale(1.1)";
      };

      bubble.onmouseleave = function () {
        bubble.style.transform = "scale(1)";
      };

      parent.appendChild(bubble);
    }
  }

  /*******************CASE 4******************************/
  function displayEventSkyline(resultObj) {
    let resultSet = resultObj.results;
    let parent = document.querySelector("#childOne");
    let eventCounts = {};

    parent.removeAttribute("style");

    // Count each event
    for (let i = 0; i < resultSet.length; i++) {
      let event = resultSet[i].event_name;

      if (eventCounts[event] === undefined) {
        eventCounts[event] = 0;
      }

      eventCounts[event]++;
    }

    // Arrange the skyline
    parent.style.display = "flex";
    parent.style.justifyContent = "center";
    parent.style.alignItems = "flex-end";
    parent.style.flexWrap = "wrap";
    parent.style.gap = "20px";
    parent.style.minHeight = "450px";
    parent.style.padding = "30px 0";

    let maxCount = Math.max(...Object.values(eventCounts));

    for (let event in eventCounts) {
      let count = eventCounts[event];
      let height = (count / maxCount) * 300;

      // Create the building container
      let container = document.createElement("div");

      container.style.width = "120px";
      container.style.display = "flex";
      container.style.flexDirection = "column";
      container.style.alignItems = "center";

      // Display the count above the building
      let number = document.createElement("div");
      number.textContent = count;
      number.style.marginBottom = "8px";
      number.style.fontWeight = "bold";

      // Create the building
      let building = document.createElement("div");

      building.style.width = "90px";
      building.style.height = height + "px";
      building.style.backgroundColor = "slateblue";
      building.style.borderRadius = "4px 4px 0 0";
      building.style.overflow = "hidden";

      // Arrange the windows
      building.style.display = "flex";
      building.style.flexWrap = "wrap";
      building.style.alignContent = "flex-start";
      building.style.justifyContent = "center";
      building.style.gap = "8px";
      building.style.paddingTop = "10px";
      building.style.boxSizing = "border-box";

      let numberOfWindows = Math.floor(height / 20) * 3;

      // Create the windows
      for (let j = 0; j < numberOfWindows; j++) {
        let buildingWindow = document.createElement("div");

        buildingWindow.style.width = "15px";
        buildingWindow.style.height = "10px";
        buildingWindow.style.backgroundColor = "lightyellow";

        building.appendChild(buildingWindow);
      }

      // Create the event label
      let label = document.createElement("div");

      label.textContent = event;
      label.style.width = "120px";
      label.style.height = "65px";
      label.style.textAlign = "center";
      label.style.fontSize = "13px";
      label.style.marginTop = "10px";

      // Hover animation
      building.style.transition = "0.3s";
      building.style.cursor = "pointer";

      building.onmouseenter = function () {
        building.style.backgroundColor = "mediumpurple";
      };

      building.onmouseleave = function () {
        building.style.backgroundColor = "slateblue";
      };

      building.title = event + ": " + count;

      // Add everything to the container
      container.appendChild(number);
      container.appendChild(building);
      container.appendChild(label);

      parent.appendChild(container);
    }
  }

  /*******************CASE 5******************************/
  function displayEmotionalFlow(resultObj) {
    let resultSet = resultObj.results;
    let parent = document.querySelector("#childOne");
    let transitionCounts = {};

    // Count the transitions
    for (let i = 0; i < resultSet.length; i++) {
      let before = resultSet[i].start_mood;
      let after = resultSet[i].after_mood;

      let transition = before + " -> " + after;

      if (transitionCounts[transition] === undefined) {
        transitionCounts[transition] = 0;
      }

      transitionCounts[transition]++;
    }

    parent.style.display = "flex";
    parent.style.flexDirection = "column";
    parent.style.alignItems = "center";
    parent.style.gap = "10px";

    let maxCount = Math.max(...Object.values(transitionCounts));

    // Create the transition bars
    for (let transition in transitionCounts) {
      let count = transitionCounts[transition];
      let moods = transition.split(" -> ");

      let row = document.createElement("div");

      row.style.display = "flex";
      row.style.alignItems = "center";
      row.style.gap = "20px";

      // Starting mood
      let beforeLabel = document.createElement("div");
      beforeLabel.textContent = moods[0];
      beforeLabel.style.width = "80px";

      // Transition bar
      let bar = document.createElement("div");

      bar.style.width = (count / maxCount) * 300 + "px";
      bar.style.height = "30px";
      bar.style.backgroundColor = "mediumpurple";
      bar.style.textAlign = "center";
      bar.textContent = count;

      let barContainer = document.createElement("div");
      barContainer.style.width = "300px";
      barContainer.appendChild(bar);

      // Resulting mood
      let afterLabel = document.createElement("div");
      afterLabel.textContent = moods[1];
      afterLabel.style.width = "80px";

      row.appendChild(beforeLabel);
      row.appendChild(barContainer);
      row.appendChild(afterLabel);

      parent.appendChild(row);
    }
  }

  /*******************CASE 6******************************/
  function displayMoodMosaic(resultObj) {
    let resultSet = resultObj.results;
    let parent = document.querySelector("#childOne");

    let moodColors = {
      happy: "gold",
      excited: "orange",
      sad: "steelblue",
      angry: "salmon",
      calm: "lightgreen",
      neutral: "gray",
      anxious: "purple",
      moody: "pink",
      hurt: "lightblue",
    };

    parent.style.position = "relative";
    parent.style.display = "block";

    let columns = Math.max(1, Math.floor(parent.clientWidth / 10));

    for (let i = 0; i < resultSet.length; i++) {
      let mood = resultSet[i].after_mood;

      let tile = document.createElement("div");

      tile.style.width = "8px";
      tile.style.height = "8px";
      tile.style.backgroundColor = moodColors[mood] || "gray";
      tile.style.position = "absolute";

      // Calculate the positions
      let xPos = (i % columns) * 10;
      let yPos = Math.floor(i / columns) * 10 + 50;

      // Create the wave
      yPos = yPos + Math.sin(xPos * 0.02) * 40;

      tile.style.left = xPos + "px";
      tile.style.top = yPos + "px";

      tile.title = mood;

      parent.appendChild(tile);
    }

    parent.style.height =
      Math.ceil(resultSet.length / columns) * 10 + 100 + "px";
  }

  /*****************DISPLAY AS DEFAULT GRID :: AT ONLOAD ******************************/
  function displayAsDefault(resultOBj) {
    //reset
    dataPoints = [];
    let xPos = 0;
    let yPos = 0;
    const NUM_COLS = 50;
    const CELL_SIZE = 20;
    let coloredDays = {};
    let resultSet = resultOBj.results;
    possibleDays = resultOBj.days;
    /*
  1: get the array of days (the second entry in the resultOBj)
  2: for each possible day (7)  - create a key value pair -> day: color and put in the
  coloredDays object
  */
    console.log(possibleDays);
    let possibleColors = [
      "rgb(255, 102, 153)",
      "rgb(255, 77, 136)",
      "rgb(255, 51, 119)",
      "rgb(255, 26, 102)",
      "rgb(255, 0, 85)",
      "rgb(255, 0, 85)",
      "rgb(255, 0, 85)",
    ];

    for (let i = 0; i < possibleDays.length; i++) {
      coloredDays[possibleDays[i]] = possibleColors[i];
    }
    /* for through each result
1: create a new MyDataPoint object and pass the properties from the db result entry to the object constructor
2: set the color using the coloredDays object associated with the resultSet[i].day
3:  put into the dataPoints array.
**/
    //set background of parent ... for fun ..
    document.querySelector("#parent-wrapper").style.background =
      "rgba(255,0,0,.4)";
    description.textContent = "DEfAULT CASE";
    description.style.color = "rgb(255, 0, 85)";

    //last  element is the helper array...
    for (let i = 0; i < resultSet.length - 1; i++) {
      dataPoints.push(
        new myDataPoint(
          resultSet[i].dataId,
          resultSet[i].day,
          resultSet[i].weather,
          resultSet[i].start_mood,
          resultSet[i].after_mood,
          resultSet[i].after_mood_strength,
          resultSet[i].event_affect_strength,
          resultSet[i].evnet_name,
          //map to the day ...
          coloredDays[resultSet[i].day],
          //last parameter is where should this go...
          document.querySelector("#childOne"),
          //which css style///
          "point",
        ),
      );

      /** this code is rather brittle - but does the job for now .. draw a grid of data points ..
//*** drawing a grid ****/
      if (i % NUM_COLS === 0) {
        //reset x and inc y (go to next row)
        xPos = 0;
        yPos += CELL_SIZE;
      } else {
        //just move along in the column
        xPos += CELL_SIZE;
      }
      //update the position of the data point...
      dataPoints[i].update(xPos, yPos);
    } //for
    document.querySelector("#childOne").style.height = `${yPos + CELL_SIZE}px`;
  } //function

  /***********************************************/
};
