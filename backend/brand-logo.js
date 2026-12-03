import {Jimp} from 'jimp';
import '../public/logo-utils.js';
export async function trimLogo(value){
 const image=await Jimp.read(Buffer.from(value.split(',')[1],'base64'));
 image.crop(globalThis.BrandLogo.bounds(image.bitmap.data,image.width,image.height));
 return image;
}
