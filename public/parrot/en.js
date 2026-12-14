const en=new URLSearchParams(location.search).get('lang')!=='zh'
if(en){
 document.documentElement.lang='en'
 const titles=['360° View','Record','Connect with Others','Internal Structure','Detachable Base','Details']
 const copy=['','Stroke Parrot to record the sounds of your walk. A steady light indicates that recording is in progress.','Gently bump your Parrot against a friend’s to exchange routes. A blinking light indicates that the two Parrots are connecting.','','The body lifts to reveal how it fits onto the magnetic base.','Look along the seam to find the button and USB-C port.']
 features.forEach((row,i)=>row.splice(0,2,titles[i],copy[i]))
 const groups=['Overview','Board front','Board back','Power','Wing lights','Speaker']
 const rows=`Speaker|The diaphragm and voice coil face the wing.
GNSS antenna|The ceramic patch receives satellite signals.
Main board|The controller and connectors sit on the front, sensors and storage on the back.
Battery|The flat lithium cell powers the device.
Wing lights|Select Wing lights to see the layers along the shell.
Rear chips|Positioning, motion sensing, audio and memory sit on the reverse.
Base|The raised centre fits into the recess under the body.
Shell|The two halves open along the centre seam.
Main board|The board extends to the charging port at the tail.
Controller|The ESP32-S3-MINI-1 handles control and wireless connections.
PCB antenna|A copper trace supports Wi-Fi and Bluetooth.
GNSS antenna|The ceramic patch faces upwards.
Microphone|The ICS-43434 digital microphone captures sound.
Contacts|Spring contacts connect the touch areas on the head and back.
USB-C|The metal socket and tongue form the charging port.
Charger|This chip manages battery charging.
Pairing switch|The rear switch pairs or resets the device.
FPC sockets|Two sockets connect the flexible wing circuits.
Receiver|The MAX-M10S converts satellite signals into position data.
Motion sensor|The LSM6DSO measures acceleration and angular velocity.
Amplifier|The MAX98357A drives the speaker.
Flash memory|The W25N01GV stores data locally.
Regulator|Maintains a 3.3 V supply for the board.
Battery socket|Connects the battery leads to the board.
Passives|Surface-mounted resistors and capacitors surround the chips.
Foam pad|Cushions the cell against the circuit board.
LiPo cell|The lithium polymer cell powers the internal components.
Protection PCB|Insulating tape covers the protection circuit beside the cell.
Battery leads|Two leads connect the cell to the board.
Body magnets|A pair of circular magnets sits under the body.
Base magnets|These magnets align with the pair in the body.
Base shell|Two covers enclose the magnets.
Light strip|The curved strip feeds light into the guide.
Light guide|A clear curved plate distributes light along the shell.
Shell|The arc surrounds the graduated sound holes.
Diffuser|The translucent cover softens the light passing through it.
Flex circuit|The flexible circuit follows the lower edge of the wing.
Side LEDs|Three LEDs sit on the flexible circuit.
Frame|The frame supports the diaphragm.
Diaphragm|The diaphragm vibrates to produce sound.
Dome|The central dome moves with the diaphragm.
Foam seal|Channels sound towards the holes in the wing.
Leads|Two wires connect the speaker to the circuit board.`.split('\n')
 catalogue.forEach((group,i)=>{
  group[0]=groups[i]
  group[8].forEach(row=>{[row[0],row[2]]=rows.shift().split('|')})
 })
 document.querySelector('nav').ariaLabel='Design features'
 document.querySelector('#stage').ariaLabel='Parrot 3D viewer'
 document.querySelector('canvas').ariaLabel='Drag or use arrow keys to rotate. Double click to reset.'
 document.querySelector('.track').ariaLabel='Loading'
 document.querySelector('#again').textContent='Retry'
}
