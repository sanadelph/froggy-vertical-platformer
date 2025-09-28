import { isColliding, isPlatformColliding, gravity } from "../utils";
import Sprite from "./Sprite";

export default class Player extends Sprite {
  constructor({ 
    context,
    position, 
    collisionBlocks, 
    platformCollisionBlocks, 
    imageSrc, 
    frameRate, 
    scale = 1.2, 
    anims 
  }) {
    super({context, imageSrc, frameRate, scale});
    this.position = position;
    this.velocity = {
      x: 0,
      y: 1,
    }
    this.collisionBlocks = collisionBlocks;
    this.platformCollisionBlocks= platformCollisionBlocks;
    this.hitbox = {
      position: {
        x: this.position.x,
        y: this.position.y,
      },
      width: 10,
      height: 10,
    }
    this.anims = anims;
    this.lastDirection = 'right';
    for(let key in this.anims) {
      const img = new Image();
      img.src = this.anims[key].imageSrc;
      this.anims[key].image = img;
    }

    this.cameraBox = {
      position: {
        x: this.position.x - 70,
        y: this.position.y
      },
      width: 200,
      height: 80
    }
  }

  shouldPanCameraToLeft({canvas, camera}) {
    const cameraBoxRightSide = this.cameraBox.position.x + this.cameraBox.width;
    // in case the right side of the camera box is
    // greater than or equal to the bg size, return altogether
    if(cameraBoxRightSide >= 575) return;
    // is camera's right side greater than or equal to 
    // scaled down canvas size?
    if(cameraBoxRightSide >= canvas.width / 3.5 + Math.abs(camera.position.x)) {
      camera.position.x -= this.velocity.x;
    }
  }
  
  shouldPanCameraToRight({canvas, camera}) {
    const cameraBoxLeftSide = this.cameraBox.position.x;
    if(cameraBoxLeftSide <= 0) return;
    
    if(cameraBoxLeftSide <= Math.abs(camera.position.x)) {
      // since we're going to left, subtracting by a negative
      // value gives a positive value, therefore the camera
      // will span to right
      camera.position.x -= this.velocity.x;
    }
  }

  shouldPanCameraToDown({canvas, camera}) {
    const cameraBoxTopSide = this.cameraBox.position.y;
    if(cameraBoxTopSide + this.velocity.y <= 0) return;
    
    if(cameraBoxTopSide <= Math.abs(camera.position.y)) {
      camera.position.y -= this.velocity.y;
    }
  }

  shouldPanCameraToUp({canvas, camera}) {
    const cameraBoxBottomSide = this.cameraBox.position.y + this.cameraBox.height;
    if(cameraBoxBottomSide + this.velocity.y >= 432) return;
    
    if(cameraBoxBottomSide >= Math.abs(camera.position.y) + (canvas.height / 3.5)) {
      camera.position.y -= this.velocity.y;
    }
  }

  switchSprite(key) {
    if(this.image === this.anims[key].image || !this.imageLoaded) return;

    this.currentFrame = 0; // return frame index back to 0
    this.image = this.anims[key].image;
    this.frameBuffer = this.anims[key].frameBuffer;
    this.frameRate = this.anims[key].frameRate;
  }
  // draw() {
    //    context.fillStyle = "red";
    //    context.fillRect(this.position.x, this.position.y, this.width, this.height);
    // }
    update() {
      this.updateFrames();
      this.updateHitbox();
      this.updateCameraBox();

      // DEBUG STUFF
      // context.fillStyle = "rgba(0, 0, 255, 0.23)";
      // context.fillRect(this.cameraBox.position.x, 
      //   this.cameraBox.position.y, 
      //   this.cameraBox.width, 
      //   this.cameraBox.height
      // );
      // draw out image
      // context.fillStyle = "rgba(0, 255, 0, 0.23)";
      // context.fillRect(this.position.x, this.position.y, this.width, this.height);
      // context.fillStyle = "rgba(255, 0, 0, 0.23)";
      // context.fillRect(this.hitbox.position.x, this.hitbox.position.y, this.hitbox.width, this.hitbox.height);

      this.draw();

      this.position.x += this.velocity.x;
      this.updateHitbox();
      this.checkHorizontalCollisions();
      this.applyGravity();
      this.updateHitbox();
      this.checkVerticalCollisions();
  }

  updateHitbox() {
    this.hitbox = {
        position: {
          x: this.position.x + 11,
          y: this.position.y + 20,
        },
        width: 18,
        height: 8,
      }
  }

  updateCameraBox() {
    this.cameraBox = {
      position: {
        x: this.position.x - 70,
        y: this.position.y
      },
      width: 200,
      height: 80
    }
  }

  checkHorizontalCanvasCollision() {
    if(this.hitbox.position.x + this.hitbox.width + this.velocity.x >= 576 ||
      this.hitbox.position.x + this.velocity.x <= 0
    ) {
      this.velocity.x = 0;
    }
  }
  
  checkVerticalCollisions() {
    for(let i = 0; i <this.platformCollisionBlocks.length; i++) {
      const collisionBlock = this.platformCollisionBlocks[i];
      // does the player intersect with the collision block?
      if(isColliding({obj1: this.hitbox, obj2: collisionBlock})) {
        if(this.velocity.y > 0) {
          this.velocity.y = 0;
          const offset = this.hitbox.position.y - this.position.y + this.hitbox.height;
          this.position.y = collisionBlock.position.y - offset - 0.01;
          break;
        }
        if(this.velocity.y < 0) {
          this.velocity.y = 0;
          const offset = this.hitbox.position.y - this.position.y;
          this.position.y = collisionBlock.position.y + collisionBlock.height - offset + 0.01;
          break;
        }
      }
    }

    // platform collision blocks
    for(let i = 0; i <this.collisionBlocks.length; i++) {
      const collisionBlock = this.collisionBlocks[i];
      // does the player intersect with the collision block?
      if(isPlatformColliding({obj1: this.hitbox, obj2: collisionBlock})) {
        if(this.velocity.y > 0) {
          this.velocity.y = 0;
          const offset = this.hitbox.position.y - this.position.y + this.hitbox.height;
          this.position.y = collisionBlock.position.y - offset - 0.01;
          break;
        }
        // if(this.velocity.y < 0) {
        //   this.velocity.y = 0;
        //   const offset = this.hitbox.position.y - this.position.y;
        //   this.position.y = collisionBlock.position.y + collisionBlock.height - offset + 0.01;
        //   break;
        // }
      }
    }
  }

  checkHorizontalCollisions() {
    for(let i = 0; i <this.collisionBlocks.length; i++) {
      const collisionBlock = this.collisionBlocks[i];
      // does the player intersect with the collision block?
      if(isColliding({obj1: this.hitbox, obj2: collisionBlock})) {
        if(this.velocity.x > 0) {
          this.velocity.x = 0;
          const offset = this.hitbox.position.x - this.position.x + this.hitbox.width;
          this.position.x = collisionBlock.position.x - offset - 0.01;
          break;
        }
        if(this.velocity.x < 0) {
          this.velocity.x = 0;
          const offset = this.hitbox.position.x - this.position.x;
          this.position.x = collisionBlock.position.x + collisionBlock.width - offset + 0.01;
          break;
        }
      }
    }
  }
  
  applyGravity() {
    this.velocity.y += gravity;
    this.position.y += this.velocity.y;
  }
}
