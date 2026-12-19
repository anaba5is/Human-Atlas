// Scan a triangle soup in local grid coordinates. Only build a solid from a
// balanced crossing sequence. Open surfaces still contribute barrier samples.
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <vector>
struct Vec {
  double x,y,z;
  Vec operator+(Vec b) const {return {x+b.x,y+b.y,z+b.z};}
  Vec operator-(Vec b) const {return {x-b.x,y-b.y,z-b.z};}
  Vec operator*(double s) const {return {x*s,y*s,z*s};}
  double length() const {return std::sqrt(x*x+y*y+z*z);}
};
struct Event {double z; int direction;};
extern "C" void voxel(uint8_t* grid,int nx,int ny,int nz,const Vec* t,int count,int fill){
  int x0=nx,x1=0,y0=ny,y1=0;
  for(int i=0;i<count*3;i++){
    x0=std::min(x0,(int)std::floor(t[i].x));x1=std::max(x1,(int)std::ceil(t[i].x));
    y0=std::min(y0,(int)std::floor(t[i].y));y1=std::max(y1,(int)std::ceil(t[i].y));
  }
  x0=std::max(0,x0);x1=std::min(nx-1,x1);y0=std::max(0,y0);y1=std::min(ny-1,y1);
  if(x1<x0||y1<y0)return;
  int width=y1-y0+1;
  std::vector<std::vector<Event>> rays((x1-x0+1)*width);
  for (int i=0;i<count;i++){
    Vec a=t[3*i],b=t[3*i+1],c=t[3*i+2],u=b-a,v=c-a;
    int left=std::max(x0,(int)std::floor(std::min({a.x,b.x,c.x})));
    int right=std::min(x1,(int)std::ceil(std::max({a.x,b.x,c.x})));
    int low=std::max(y0,(int)std::floor(std::min({a.y,b.y,c.y})));
    int high=std::min(y1,(int)std::ceil(std::max({a.y,b.y,c.y})));
    if(right<left||high<low)continue;
    double det=u.x*v.y-u.y*v.x;
    if(fill && std::abs(det)>1e-11){
      for(int x=left;x<=right;x++)for(int y=low;y<=high;y++){
        double dx=x+1.27e-6-a.x,dy=y+2.13e-6-a.y;
        double s=(dx*v.y-dy*v.x)/det,r=(dy*u.x-dx*u.y)/det;
        if(s<0||r<0||s+r>1)continue;
        rays[(x-x0)*width+y-y0].push_back({a.z+s*u.z+r*v.z,det<0?1:-1});
      }
    }
    if(std::min({a.z,b.z,c.z})>nz||std::max({a.z,b.z,c.z})< -1)continue;
    int n=std::max(1,(int)std::ceil(2.0*std::max({u.length(),v.length(),(c-b).length()})));
    for(int s=0;s<=n;s++){
      Vec p=a+u*(double(s)/n);
      for(int r=0;r<=n-s;r++){
        Vec q=p+v*(double(r)/n);
        int x=std::floor(q.x+.5),y=std::floor(q.y+.5),z=std::floor(q.z+.5);
        if(x>=0&&x<nx&&y>=0&&y<ny&&z>=0&&z<nz)grid[(x*ny+y)*nz+z]=1;
      }
    }
  }
  if(!fill)return;
  for(int x=x0;x<=x1;x++)for(int y=y0;y<=y1;y++){
    auto &line=rays[(x-x0)*width+y-y0];
    if(line.empty())continue;
    std::sort(line.begin(),line.end(),[](Event a,Event b){return a.z<b.z;});
    int depth=0;
    for(auto e:line)depth+=e.direction;
    if(depth!=0)continue;
    int last=0;
    for(auto e:line){
      int end=std::max(0,std::min(nz,int(std::ceil(e.z))));
      if(depth!=0)std::fill(grid+(x*ny+y)*nz+last,grid+(x*ny+y)*nz+end,1);
      last=end;
      depth+=e.direction;
    }
  }
}
