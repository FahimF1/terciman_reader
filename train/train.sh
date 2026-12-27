#!/bin/bash
# bash train.sh LINES_FOLDER START.lstm START.traineddata STEPS OUT.traineddata
# START.lstm must be a trainable model: see unlock.py. Pictures must already be packed as .lstmf.
set -e
W=$(mktemp -d); ls "$1"/*.lstmf | sort -R > "$W/list"
lstmtraining --continue_from "$2" --traineddata "$3" --train_listfile "$W/list" --model_output "$W/ck" --learning_rate 0.0004 --max_iterations "$4"
lstmtraining --stop_training --convert_to_int --continue_from "$W/ck_checkpoint" --traineddata "$3" --model_output "$5"
