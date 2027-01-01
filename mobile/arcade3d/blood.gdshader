shader_type spatial;
render_mode unshaded, cull_disabled;
uniform float travel;
varying float depth;
varying float wave;
varying vec2 coord;
void vertex(){
 float a=UV.x*6.2831853;
 float z=VERTEX.z;
 float s=z-travel*1.65;
 depth=10.-z;
 float bend=smoothstep(0.,29.,depth);
 vec2 axis=vec2(2.7*sin(z*.155+travel*.19),2.3*cos(z*.137+travel*.2))*bend;
 wave=sin(1.48*s+1.3*cos(4.*a+s*.22))*.27+sin(a*7.+s*.71)*.21+sin(3.*a-s*.4)*.38;
 float r=7.2+wave+.38*sin(s*.9);
 // Keep the playable corridor clear of the wall until the gate spawn plane.
 r=max(r,(6.25+length(axis))*(1.-smoothstep(17.5,24.,depth)));
 VERTEX.xy=axis+vec2(cos(a),sin(a))*r;
 coord=vec2(a*8.+sin(.7*s)*.33,s*.76);
}
float hash(vec2 p){
 return fract(sin(dot(p,vec2(112.3,194.4)))*2431.35);
}
void fragment(){
 vec2 p=coord;
 p.x+=.14*sin(p.y*3.+p.x);
 p.y+=.1*sin(p.x*4.2);
 vec2 q=floor(p);
 vec2 f=fract(p);
 float a=10.;float b=10.;
 for(int i=-1;i<=1;i++){
  for(int j=-1;j<=1;j++){
   vec2 d=vec2(float(i),float(j));
   vec2 r=d+vec2(.17)+.66*vec2(hash(q+d),hash(q+d+42.))-f;
   float l=dot(r,r);
   b=min(b,max(a,l));a=min(a,l);
  }
 }
 float ridge=exp(-14.*(b-a));
 float d=depth;
 float tissue=.58+.28*wave+.11*sin(coord.y*1.56+coord.x*.45)+.06*cos(coord.y*5.1);
 vec3 base=mix(vec3(.115,.015,.115),vec3(.9,.194,.245),clamp(tissue,0.,1.));
 base+=vec3(.36,.17,.13)*(ridge*.64+.35*exp(-10.*a));
 base+=vec3(.21,.06,.09)*pow(max(.0,sin(coord.x*.75+.3*coord.y)),7.);
 base*=.6+.23*cos(coord.x*.25)+.18*sin(coord.y*.72);
 base+=vec3(1.,.54,.27)*pow(max(0.,cos(coord.x*.5-.43*coord.y)),6.)*smoothstep(.3,.9,tissue);
 ALBEDO=mix(base,vec3(.052,.016,.09),smoothstep(8.,34.,d));
}
