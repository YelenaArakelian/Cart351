# Exercise 4 – MongoDB Data Visualization

## Project Description

The goal of this exercise was to collect data from MongoDB using different queries and display the results in creative ways. I created four different visualizations using JavaScript, shapes, colors and simple animations.

## Query 3 – Positive Moods

### Query Explanation

This query retrieves documents where the resulting mood is positive. The `$in` operator is used to check if the `after_mood` value matches one of the moods inside the `positive_moods` list.

### Visualization – Mood Bubbles

I decided to represent each mood as a bubble. The size of each bubble depends on how frequently the mood appears in the results. I also adjusted the sizes to make the differences between the moods more noticeable. The mood name and its total count are displayed inside each bubble.

A hover animation was added to make the visualization more interactive.

[Query 3](screenshots/query3.png)

## Query 4 – Event Names

### Query Explanation

This query retrieves documents and sorts them by their `event_name`. The `.sort()` method takes the field name and the value `1`, which sorts the event names in ascending alphabetical order.

### Visualization – Event Skyline

For this visualization, I wanted to recreate the appearance of a city skyline. Each building represents a different event, and its height depends on how many times that event appears in the results.

I added windows to make the rectangles look more like buildings. The event names are displayed underneath, while their total counts appear above. The buildings also change color when the user hovers over them.

[Query 4](screenshots/query4.png)

## Query 5 – Mood Transitions

### Query Explanation

This query retrieves documents associated with Monday or Tuesday and sorts them according to the strength of the event's impact. Multiple conditions are used to retrieve documents matching either day.

### Visualization – Emotional Transitions

I wanted to explore how a person's mood changes after experiencing an event. The starting mood is displayed on the left, while the resulting mood is displayed on the right.

The length of each bar represents how frequently that specific mood transition occurred. The bars are organized from the most frequent transition to the least frequent. Different colors are also used to represent the resulting moods.

A hover animation was added to emphasize individual bars.

[Query 5](screenshots/query5.png)

## Query 6 – Negative Moods

### Query Explanation

This query retrieves documents where both the starting mood and the resulting mood belong to the selected negative mood categories. Multiple conditions are combined to filter the documents. The results are then sorted by weather.

### Visualization – Emotional Wave

I wanted to create something more abstract for this visualization. Each small square represents a document, and its color represents the resulting mood. I used Math.sin() to arrange the squares in a wave pattern. The idea behind the wave was to represent how emotions can change and move over time.

[Query 6](screenshots/query6.png)

## Conclusion

Through this exercise, I learned how to retrieve, filter, sort and visualize information from a MongoDB database. I also explored how simple shapes, colors, mathematical functions and animations can transform raw data into more creative and understandable visualizations.
