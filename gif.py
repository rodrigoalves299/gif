import imageio.v3 as iio

filenames = ['team-pic1.png' , 'team-pic2.png']  # List of image filenames

images = []


for filename in filenames:
    images.append(iio.imread(filename))  # Read each image and append to the list
    
    
iio.imwrite('team.gif', images, duration = 500, loop = 0)