"use strict";
function startModel(){
 const T=THREE,container=document.getElementById("viewport");
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.outputColorSpace=T.SRGBColorSpace;
 const canvas=renderer.domElement;canvas.tabIndex=0;canvas.setAttribute("aria-label","3D beta cells and body cell. Drag or use arrow keys to rotate. Use buttons to zoom.");
 container.prepend(canvas);
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(40,1,0.1,100);
 scene.add(new T.HemisphereLight(0xfff8e2,0x3e675e,2.5));
 const light=new T.DirectionalLight(0xffffff,3);light.position.set(3,5,7);scene.add(light);
 const root=new T.Group();scene.add(root);
 const mat=(color,extra={})=>new T.MeshStandardMaterial({color,roughness:.45,...extra});
 const betaMat=mat(0x407c9a),glucoseMat=mat(0xe2ae3c),insulinMat=mat(0x2ca792),immuneMat=mat(0xd96255),tissueMat=mat(0x88bdb0,{transparent:true,opacity:.48});
 function sphere(parent,r,finish,x,y,z){const m=new T.Mesh(new T.SphereGeometry(r,24,16),finish);m.position.set(x,y,z);parent.add(m);return m;}
 const beta=new T.Group();root.add(beta);beta.position.x=-1.5;
 for(let i=0;i<7;i++){const angle=i*2.4;const cell=sphere(beta,.26,betaMat,Math.cos(angle)*.46,Math.sin(angle)*.47,(i%2)*.23);sphere(cell,.08,mat(0x224b66),0,0,.21);}
 const tissue=new T.Group();root.add(tissue);tissue.position.x=1.35;
 const membrane=sphere(tissue,.83,tissueMat,0,0,0);membrane.scale.set(1,1.15,.8);
 sphere(tissue,.25,mat(0x427d70),.13,.05,.02);
 const receptors=[];
 for(let i=0;i<6;i++){const angle=i*Math.PI/3;const r=sphere(tissue,.08,insulinMat,Math.cos(angle)*.79,Math.sin(angle)*.89,.07);receptors.push(r);}
 function label(text,x,y){const c=document.createElement("canvas");c.width=512;c.height=96;const ctx=c.getContext("2d");ctx.font="bold 38px system-ui";ctx.textAlign="center";ctx.fillStyle="#193c37";ctx.fillText(text,256,60);const sprite=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),depthTest:false}));sprite.position.set(x,y,.5);sprite.scale.set(2.15,.40,1);root.add(sprite);}
 label("Pancreatic beta cells",-1.5,-1.24);label("Body cell",1.35,-1.24);
 const insulin=Array.from({length:12},()=>sphere(root,.07,insulinMat,0,0,0));
 const glucose=Array.from({length:18},()=>sphere(root,.085,glucoseMat,0,0,0));
 const immune=Array.from({length:8},()=>sphere(root,.10,immuneMat,0,0,0));
 let heading=.10,tilt=.10,distance=7.2,down=null,elapsed=0,last=0;
 function zoom(f){distance=T.MathUtils.clamp(distance*f,4.5,11);}
 document.getElementById("zoomIn").onclick=()=>zoom(.88);
 document.getElementById("zoomOut").onclick=()=>zoom(1.14);
 document.getElementById("reset").onclick=()=>{heading=.1;tilt=.1;distance=7.2;};
 canvas.onpointerdown=e=>{down=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId);};
 canvas.onpointermove=e=>{if(!down)return;heading-=(e.clientX-down[0])*.008;tilt=T.MathUtils.clamp(tilt+(e.clientY-down[1])*.006,-1,1);down=[e.clientX,e.clientY];};
 canvas.onpointerup=canvas.onpointercancel=()=>{down=null;};
 canvas.addEventListener("wheel",e=>{e.preventDefault();zoom(Math.exp(Math.max(-150,Math.min(150,e.deltaY))*.001));},{passive:false});
 canvas.onkeydown=e=>{if(e.key==="ArrowLeft")heading-=.15;else if(e.key==="ArrowRight")heading+=.15;else if(e.key==="ArrowUp")tilt=Math.min(1,tilt+.12);else if(e.key==="ArrowDown")tilt=Math.max(-1,tilt-.12);else return;e.preventDefault();};
 function resize(){camera.aspect=container.clientWidth/container.clientHeight;camera.updateProjectionMatrix();renderer.setSize(container.clientWidth,container.clientHeight,false);}
 new ResizeObserver(resize).observe(container);resize();
 renderer.setAnimationLoop(time=>{
 const state=window.diabetesView;
 if(!state.paused)elapsed+=Math.min(time-last,60)/1000;last=time;
 const t=elapsed;
 beta.children.forEach((cell,i)=>{cell.scale.setScalar(state.type===0?(i<2?1:.45):state.type===2?(i<4?1:.65):1);});
 betaMat.emissive.set(state.part===0?0x163348:0x000000);
 tissueMat.emissive.set(state.part===2?0x225e47:0x000000);
 insulin.forEach((bead,i)=>{bead.visible=i<(state.type===0?2:state.type===2?6:12);const p=(t*.19+i/12)%1;bead.position.set(-1.2+p*2.4,Math.sin(i*2.1)*.32,Math.cos(i)*.28+.15);});
 glucose.forEach((bead,i)=>{bead.visible=state.meal||i<6;const angle=t*.45+i*.9;bead.position.set(1.35+Math.cos(angle)*(state.type===1?1.15:1.04),Math.sin(angle)*.96,Math.sin(i*2)*.45+.12);});
 immune.forEach((bead,i)=>{bead.visible=state.type!==1;const angle=t*.5+i*Math.PI/4;bead.position.set(-1.5+Math.cos(angle)*.83,Math.sin(angle)*.79,.3+Math.sin(i)*.2);bead.scale.setScalar(state.part===1?1.3:1);});
 receptors.forEach(r=>r.scale.setScalar(state.type===1?.65:1));
 const fit=Math.max(1,1.2/camera.aspect);
 camera.position.set(Math.sin(heading)*distance*fit,Math.sin(tilt)*distance*fit,Math.cos(heading)*Math.cos(tilt)*distance*fit);
 camera.lookAt(0,0,0);renderer.render(scene,camera);
 });
}
try{startModel();}catch(error){document.getElementById("modelError").hidden=false;console.error(error);}
