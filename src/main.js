import Player from "./classes/Player";
import Sprite from "./classes/Sprite";
import CollisionBlock from "./classes/CollisionBlock";
import { floorCollisions, platformCollisions } from "./data/collisions";

const canvas = document.querySelector('canvas');
const context = canvas.getContext('2d');

canvas.width = 1024;
canvas.height = 576;

const scaledCanvas = {
  width: canvas.width/3.5,
  height: canvas.height/3.5,
}

// format a 2D array for each row and column
const floorCollisions2D = [];
for(let i=0; i<floorCollisions.length; i+=36) {
  // push each 36 row into their own array
  floorCollisions2D.push(floorCollisions.slice(i, i + 36));
};

const collisionBlocks = [];
floorCollisions2D.forEach((row, y) => {
  row.forEach((collision, x) => {
    if(collision === 9706)
      collisionBlocks.push(
        new CollisionBlock({
          position: {
            x: x*16,
            y: y*16,
          }
        })
      );
  })
});

// format a 2D array for each row and column
const platformCollisions2D = [];
for(let i=0; i<platformCollisions.length; i+=36) {
  // push each 36 row into their own array
  platformCollisions2D.push(platformCollisions.slice(i, i + 36));
};

const platformCollisionBlocks = [];
platformCollisions2D.forEach((row, y) => {
  row.forEach((collision, x) => {
    if(collision === 9706)
      platformCollisionBlocks.push(
        new CollisionBlock({
          position: {
            x: x*16,
            y: y*16,
          },
          height: 4
        })
      );
  })
});

const player = new Player(
  {
    context: context,
    position: {
      x:100, 
      y:300,
    },
    collisionBlocks,
    platformCollisionBlocks,
    imageSrc: './assets/idle.png',
    frameRate: 3,
    anims: {
      idle : {
        imageSrc: './assets/idle.png',
        frameRate: 3,
      },
      run : {
        imageSrc: './assets/run.png',
        frameRate: 2,
        frameBuffer: 7,
      },
      jump : {
        imageSrc: './assets/jump.png',
        frameRate: 2,
        frameBuffer: 4,
      },
      fall : {
        imageSrc: './assets/fall.png',
        frameRate: 2,
        frameBuffer: 10,
      },
      fallLeft : {
        imageSrc: './assets/fall-left.png',
        frameRate: 2,
        frameBuffer: 10,
      },
      jumpLeft : {
        imageSrc: './assets/jump-left.png',
        frameRate: 2,
        frameBuffer: 4,
      },
      runLeft : {
        imageSrc: './assets/run-left.png',
        frameRate: 2,
        frameBuffer: 7,
      },
      idleLeft : {
        imageSrc: './assets/idle-left.png',
        frameRate: 3,
      },
    }
  }
);

const keys = {
  d: {
    pressed: false,
  },
  a: {
    pressed: false,
  },
}

const bg = new Sprite(
  {position:
    {
      x: 0,
      y: 0,
    },
    context: context,
    imageSrc: './assets/my_map.png',
  }
)

const camera = {
  position: {
    x: 0,
    // using static value for background's height
    // because when passing this obj to func,
    // the image has not loaded yet
    y: -432 + scaledCanvas.height,
  },
}

function animate() {
  window.requestAnimationFrame(animate);
  // clear canvas before animating player (tackle dripping effect)
  context.fillStyle = '#fff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  
  // update & scale bg
  context.save();
  context.scale(3.5, 3.5);
  context.translate(camera.position.x, camera.position.y);
  bg.update();

  // update collision blocks
  // collisionBlocks.forEach(collisionBlock => {
  //   collisionBlock.update();
  // });
  // platformCollisionBlocks.forEach(collisionBlock => {
  //   collisionBlock.update();
  // });

  // update sprites
  
  player.checkHorizontalCanvasCollision();
  player.update();

  player.velocity.x = 0;
  if(keys.d.pressed) {
    player.switchSprite('run');
    player.velocity.x = 3;
    player.lastDirection = 'right';
    player.shouldPanCameraToLeft({canvas, camera});
  }
  else if(keys.a.pressed) {
    player.switchSprite('runLeft');
    player.velocity.x = -3;
    player.lastDirection = 'left';
    player.shouldPanCameraToRight({canvas, camera});
  }
  else if(player.velocity.y === 0) {
    if(player.lastDirection === 'right')  
      player.switchSprite('idle');
    else
      player.switchSprite('idleLeft');
  }

  if(player.velocity.y < 0) {
    player.shouldPanCameraToDown({canvas, camera});
    if(player.lastDirection === 'right')
      player.switchSprite('jump');
    else
      player.switchSprite('jumpLeft');
  }
  else if(player.velocity.y > 0) {
    player.shouldPanCameraToUp({canvas, camera});
    if(player.lastDirection === 'right')   player.switchSprite('fall');
    else  player.switchSprite('fallLeft');
  }

  context.restore();
}

animate();

window.addEventListener('keydown', (e) => {
  switch (e.key) {
    case 'd':
      keys.d.pressed = true;
      break;
      case 'a':
        keys.a.pressed = true;
      break;
    case 'w':
      player.velocity.y = -7;
      break;
    default:
      break;
  }
})

window.addEventListener('keyup', (e) => {
  switch (e.key) {
    case 'd':
      keys.d.pressed = false;
      break;
      case 'a':
        keys.a.pressed = false;
      break;
    default:
      break;
  }
})