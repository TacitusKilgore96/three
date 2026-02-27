import * as THREE from "three";
import { InteractionManager } from "three.interactive";
import { gsap } from "gsap/gsap-core";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader";

export default class Initialize {

  constructor() {

    const scene = new THREE.Scene();

    const fov = 100; //field of view
    const aspect = window.innerWidth / window.innerHeight; // the canvas default
    const near = 0.01;
    const far = 1000;
    
    const camera = new THREE.PerspectiveCamera(fov, aspect, near, far);
    camera.position.set(0, 1, 4);
    camera.position.z = 1;

    scene.add(camera);

    const size = 20;
    const division = 20;
    const gridHelper = new THREE.GridHelper(size, division);
    /* scene.add(gridHelper) */

    // start light

    const al = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(al);

    const spotLight = new THREE.SpotLight(0xffffff, 10);
    spotLight.position.set(0, 2, 0);
    spotLight.angle = 0.8//spreading
    spotLight.penumbra = 0.2; //blur in my world
    spotLight.decay = 2;
    spotLight.distance = 100;
    spotLight.castShadow = true;
    scene.add(spotLight);
    spotLight.shadow.mapSize.width = 1024;
    spotLight.shadow.mapSize.height = 1024;
    spotLight.shadow.camera.near = 1;
    spotLight.shadow.camera.far = 5;

    const spotlightHelper = new THREE.SpotLightHelper(spotLight);

    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xcccccc, 2);
    scene.add(hemiLight)
    const spotLightB = new THREE.SpotLight(0xffffff, 10);
    spotLightB.position.set(0, 3, 0);
    scene.add(spotLightB);
    const dlHelper = new THREE.SpotLightHelper(spotLightB);
    scene.add(dlHelper);
    /* scene.add(spotlightHelper) */

    // end light

    // start floor

    const geometryFloor = new THREE.PlaneGeometry(30, 10);
    const materialFloor = new THREE.MeshPhongMaterial({ color: 0x284e75, side:THREE.DoubleSide});

    const floor = new THREE.Mesh( geometryFloor, materialFloor );
    floor.receiveShadow = true;

    floor.rotation.x = Math.PI / 2;
    /* scene.add(floor); */


    // end floor

    // Create textured cube
    const texture = new THREE.TextureLoader().load("assets/crate.gif");
    const geometry = new THREE.BoxGeometry(0.5, 0.5, 0.5);
    const material = new THREE.MeshPhongMaterial({ map: texture });

    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.position.y = .5;
    /* scene.add(mesh); */

    const loader = new GLTFLoader();

    loader.load ("assets/hatsune/scene.gltf", (gltf)=>{

      let model = gltf = gltf.scene;
      model.position.set(0,.5,0);
      model.scale.set(0.03, 0.03, 0.03);

      this.animateDrone(model)
      

      model.traverse((n) => {

        if (n.isMesh) {

          n.castShadow = true;

        }
      });

      scene.add(model)
    });

    const renderer = new THREE.WebGLRenderer({ 
      antialias: true,
      alpha: true

      });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    document.body.appendChild(renderer.domElement);

    // Initialize OrbitControls after renderer is created
    let controls = new OrbitControls(camera, renderer.domElement);

    const interactionManager = new InteractionManager(
      renderer,
      camera,
      renderer.domElement
    );

    interactionManager.add(mesh);

    mesh.addEventListener('click', (event) => {
      
      gsap.to(event.target.scale,{
        duration: 1,
        x: 0.15,
        y: 0.15,
        z: 0.15,
        repeat: 1,
        yoyo: true,
        ease: "bounce.out"
      })
    }) //end eventlistener

    mesh.rotation.x = 0.2;
    mesh.rotation.y = 0.2;

    renderer.render(scene, camera);

    renderer.setAnimationLoop( (time) => this.animation(
      time,
      {camera,scene,mesh,renderer}
    ));

    
    window.addEventListener( 'resize',( ) => this.onWindowResized(renderer,camera) );
  } // END constructor

  animation(time, obj) {
    /* obj.mesh.rotation.x += 0.01
    obj.mesh.rotation.y += 0.01 */

    obj.mesh.rotation.x = time / 1000;
    obj.mesh.rotation.y = time / 2000;
    obj.renderer.render(obj.scene, obj.camera);
  }

  onWindowResized(renderer, camera){

    renderer.setSize( window.innerWidth, window.innerHeight );
    camera.aspect = window.innerWidth/window.innerHeight;
    camera.updateProjectionMatrix();
  }

  animateDrone(model, camera){

    const tl = gsap.timeline( {repeat:-1, yoyo:true});
    tl.to(model.rotation,{
      duration: 2,
      y:1,
      ease:"Power2.inOut"
    });

  }

} // END class
