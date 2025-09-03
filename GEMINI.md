I am making a collection of retro games as an SPA, using canvas2d as a renderer. The art style uses simple shapes for all the games, or images if specified. Sound effects and music is provided in an audio folder, with placeholder filenames that can be replaced. All the games have a score system that allow the user to get a high score, and recored player score.
The main page is one that lists the games, in cards, with an animated background. When a game is clicked, it appears within the main page. All the games should be able to scale to any screen size, with a 16:9 ratio, and have mobile controls on mobile devices. Code is in simple ES6 with JSDoc, with different modules handling different games and UI. All the games can scale seamlessly to any screen size, with black bars, using letterbox scaling.


Games:
A simple bullet hell game with different enemies, and bullets. The main objective is to survive as long as possible and destroy enemies. The player has a health bar that when exhausted is game over.

A simple flappy bird game which has a high score system, starts out easy but becomes difficult as time goes on.

A simple auto runner game which has platforms of variable height, enemies. The goal is to last as long as possible without falling or hitting enemies. The longer you play, the harder it gets.

A simple escape the maze game which generates a random maze that the player has to escape. The mazes start out simple but become hard as time goes on. Finishing the maze quickly gives a higher score. When the maze is finished, a new maze begin. This game has no game over as the point to get a score as high as possible.

A pong game, with the objective to getting a higher score than the computer player in a time limit. If the user wins, a new game begins, with a shorter time limit, with the goal to get a high score.