"""She Found Out: the English page. Pictures for ../likhawat/make_pictures.py (LIST=sfo PYTHONPATH=<this folder>). Everyone is an invented adult. Same world as The Handwriting, with truer faces."""
LOOK = ", still from a premium 3D animated drama for adults, natural human proportions, normal sized eyes and head, detailed realistic skin with pores and fine lines, real hair strands, subtle realistic expressions, real fabric, warm cinematic light, rich colours, shallow depth of field, vertical frame, no text"
SHE = "an adult American bride of 29, oval face, hazel eyes, freckles, chestnut brown hair in a loose low bun, small pearl earrings, simple ivory satin wedding dress with long sleeves and a sheer veil"
HE = "an adult American groom of 31, square jaw, clean shaven, short sandy blond hair, black tuxedo with a white rose"
DAD = "her father, an adult American man of 60, kind tired face, short white beard, grey hair, navy blue suit, wedding ring"
STEP = "an elegant American woman of 48, sharp cheekbones, sleek black bob, emerald green satin dress"
FIL = "a silver haired American man of 62, tanned, burgundy bow tie, black dinner jacket"
PRIEST = "a gentle adult Black American minister of 55, bald, round glasses, cream robe"
CHURCH = "a white wooden church filled with cream roses and candles"
SHOTS = {
 'caught': f"Over the shoulder of {SHE}, seen from behind and out of focus at the edge of the frame, peeking through a half open door; inside a small church side room, in sharp focus, {STEP}, and {FIL}, sharing a brief secret kiss, his hand on her cheek" + LOOK,
 'shock': f"Close-up of {SHE}, hiding beside a half open wooden door, one hand over her mouth, eyes wide and wet with shock" + LOOK,
 'suspect': f"Medium close-up of {STEP}, in a small church side room, straightening the bow tie of {FIL}, a cold confident smile, lips parted as she whispers" + LOOK,
 'tell': f"{SHE}, desperate, eyebrows raised together, mouth open mid sentence, holding both arms of {HE}, in a church corridor, both faces clearly visible in profile" + LOOK,
 'groom': f"Close-up of {HE}, in a church corridor, looking away from the camera, not surprised, guilty and calm, jaw tight, lips slightly parted" + LOOK,
 'veil': f"Close-up of {SHE}, facing the camera as if it were a mirror, both hands lowering the veil over her face, one tear on her cheek, eyes suddenly cold and determined" + LOOK,
 'aisle': f"{SHE}, walking down the aisle of {CHURCH}, towards the camera, holding a bouquet, chin up, unreadable face, guests in rows on both sides turning to look at her" + LOOK,
 'priest': f"Medium close-up of {PRIEST}, at the altar of {CHURCH}, holding an open book, looking up kindly, mouth open as he speaks" + LOOK,
 'object': f"Medium shot of {SHE}, at the altar of {CHURCH}, her right hand raised high, looking straight into the camera, calm and fearless, mouth slightly open; behind her {HE}, turning to her in horror" + LOOK,
 'guests': f"Wedding guests in the front row of {CHURCH}, gasping, hands over mouths, in the middle {STEP}, frozen in fear, and next to her {FIL}, covering his face with one hand" + LOOK,
 'dad': f"Close-up of {DAD}, in {CHURCH}, hurt but gentle, eyes wet, looking at someone he loves with a small proud smile, lips slightly parted" + LOOK,
 'arm': f"{DAD}, offering his bent arm to {SHE}, at the altar of {CHURCH}, she laughs through her tears and takes it, both faces clearly visible" + LOOK,
 'leave': f"{SHE}, and {DAD}, arm in arm, walking out of the open doors of {CHURCH}, towards the camera into bright golden sunlight, both laughing, her veil flying, guests staring behind them" + LOOK,
}
