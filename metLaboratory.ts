import {
  address,
  getAddressEncoder,
  getProgramDerivedAddress,
} from "gill";
import BN from "bn.js";
import * as presaleProgram from "./clients/js/src/generated/index";

const seedSigner = getAddressEncoder().encode(address("CjUZg2ZEcxf2CjN5SiaCsb8yLYMLsZF2W64TKKBXGBKi"));
const presale = address("8DcLpDaStJ35nkG789TqR2eExZRR9VbbJzZKwLHdo14T")
const seedPresale = getAddressEncoder().encode(presale);

(async () => {
  for (let i = 0;i<=10000000; i++) {
    const pda = await getProgramDerivedAddress({
      programAddress: presaleProgram.PRESALE_PROGRAM_ADDRESS,
      seeds: [
        Buffer.from("escrow"),
        seedPresale,
        seedSigner,
        new BN(i).toArrayLike(Buffer, "le", 1),
      ]
    })
    console.log(pda[0])
    console.log(i)
    if (pda[0] === address("Can5uNrKNBVPwwWzs6vV8qSpnXheCmnBfCY3MZVrHK6N")) {
      console.log(pda)
      break
    }
  }
})().then()